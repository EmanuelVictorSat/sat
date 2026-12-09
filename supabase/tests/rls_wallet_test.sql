-- SAT — testes da carteira e do extrato (wallets / transactions).
-- Como rodar: SQL Editor > New query > cole tudo > Run (depois das 3 migrações).
-- Termina em ROLLBACK: nada é gravado.
-- Se chegar ao final, o último resultado é "TODOS OS TESTES DE CARTEIRA PASSARAM".

begin;

insert into auth.users (id, aud, role, email, raw_user_meta_data) values
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'authenticated', 'authenticated',
   '77777777777@sat.local',
   '{"nome":"Cliente C","cpf":"77777777777","email":"c@teste.com","telefone":"83999990021","nascimento":"1990-01-01","renda":3000,"tipo_renda":"clt","saldo_inicial":1000}'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'authenticated', 'authenticated',
   '88888888888@sat.local',
   '{"nome":"Cliente D","cpf":"88888888888","email":"d@teste.com","telefone":"83999990022","nascimento":"1990-01-01","renda":3000,"tipo_renda":"clt"}');

-- saldo inicial negativo é rejeitado
do $$
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (gen_random_uuid(), 'authenticated', 'authenticated', '99999999999@sat.local',
     '{"nome":"Cliente E","cpf":"99999999999","email":"e@teste.com","telefone":"83999990023","nascimento":"1990-01-01","renda":1,"tipo_renda":"clt","saldo_inicial":-5}');
  raise exception 'FALHOU: aceitou saldo inicial negativo';
exception when check_violation then null;
end $$;

-- ---------- Cliente C ----------
select set_config('request.jwt.claims',
  '{"sub":"cccccccc-cccc-cccc-cccc-cccccccccccc","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  w record;
begin
  select * into w from public.wallets;
  if w.brl <> 1000 or w.usd <> 0 or w.eur <> 0 or w.emprestimo <> 0 then
    raise exception 'FALHOU: carteira inicial incorreta';
  end if;
  if (select count(*) from public.transactions where tipo = 'saldo_inicial') <> 1 then
    raise exception 'FALHOU: extrato sem o saldo inicial';
  end if;

  -- não pode alterar saldo diretamente
  begin
    update public.wallets set brl = 999999;
    raise exception 'FALHOU: permitiu UPDATE direto na carteira';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.transactions (user_id, tipo, valor_brl)
    values ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'saldo_inicial', 1000000);
    raise exception 'FALHOU: permitiu INSERT direto no extrato';
  exception when insufficient_privilege then null;
  end;

  -- compra 100 USD a 5,00: paga 505,00
  perform public.realizar_cambio('compra', 'USD', 100, 5);
  select * into w from public.wallets;
  if w.brl <> 495 or w.usd <> 100 then
    raise exception 'FALHOU: compra não atualizou a carteira (brl %, usd %)', w.brl, w.usd;
  end if;

  -- compra sem saldo
  begin
    perform public.realizar_cambio('compra', 'EUR', 1000, 6);
    raise exception 'FALHOU: comprou sem saldo';
  exception when sqlstate 'P0001' then
    if sqlerrm like 'FALHOU%' then raise; end if;
  end;

  -- vende 50 USD a 5,00: recebe 247,50
  perform public.realizar_cambio('venda', 'USD', 50, 5);
  select * into w from public.wallets;
  if w.brl <> 742.50 or w.usd <> 50 then
    raise exception 'FALHOU: venda não atualizou a carteira (brl %, usd %)', w.brl, w.usd;
  end if;

  -- vende mais do que tem
  begin
    perform public.realizar_cambio('venda', 'USD', 51, 5);
    raise exception 'FALHOU: vendeu sem saldo';
  exception when sqlstate 'P0001' then
    if sqlerrm like 'FALHOU%' then raise; end if;
  end;

  -- cotação absurda
  begin
    perform public.realizar_cambio('compra', 'USD', 1, 0.01);
    raise exception 'FALHOU: aceitou cotação absurda';
  exception when sqlstate 'P0001' then
    if sqlerrm like 'FALHOU%' then raise; end if;
  end;

  -- empréstimo credita reais e saldo devedor
  insert into public.loan_requests (valor, parcelas, valor_parcela) values (10000, 12, 950);
  select * into w from public.wallets;
  if w.brl <> 10742.50 or w.emprestimo <> 10000 then
    raise exception 'FALHOU: empréstimo não creditou a carteira';
  end if;

  -- gasta os reais e tenta cancelar o empréstimo: bloqueado
  perform public.realizar_cambio('compra', 'USD', 2000, 5);  -- paga 10.100,00
  begin
    delete from public.loan_requests;
    raise exception 'FALHOU: cancelou empréstimo sem saldo';
  exception when sqlstate 'P0001' then
    if sqlerrm like 'FALHOU%' then raise; end if;
  end;

  -- vende os dólares e cancela: estorna
  perform public.realizar_cambio('venda', 'USD', 2050, 5);  -- recebe 10.147,50
  delete from public.loan_requests;
  select * into w from public.wallets;
  if w.emprestimo <> 0 or w.brl <> 790.00 then
    raise exception 'FALHOU: cancelamento não estornou (brl %, emp %)', w.brl, w.emprestimo;
  end if;

  if (select count(*) from public.transactions) <> 7 then
    raise exception 'FALHOU: extrato com % lançamentos (esperado 7)', (select count(*) from public.transactions);
  end if;
end $$;

-- ---------- Cliente D: não vê a carteira de C ----------
reset role;
select set_config('request.jwt.claims',
  '{"sub":"dddddddd-dddd-dddd-dddd-dddddddddddd","role":"authenticated"}', true);
set local role authenticated;

do $$
begin
  if (select count(*) from public.wallets) <> 1 or (select brl from public.wallets) <> 0 then
    raise exception 'FALHOU: cliente D vê carteira errada';
  end if;
  if (select count(*) from public.transactions) <> 0 then
    raise exception 'FALHOU: cliente D vê extrato de outro usuário';
  end if;
end $$;

-- ---------- Visitante (anon) ----------
reset role;
set local role anon;

do $$
begin
  begin
    perform 1 from public.wallets;
    raise exception 'FALHOU: anon leu wallets';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.realizar_cambio('compra', 'USD', 1, 5);
    raise exception 'FALHOU: anon executou câmbio';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;
select 'TODOS OS TESTES DE CARTEIRA PASSARAM' as resultado;

rollback;
