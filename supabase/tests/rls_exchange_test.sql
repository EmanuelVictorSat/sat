-- SAT — testes de RLS do histórico de câmbio (exchange_operations).
-- Como rodar: SQL Editor > New query > cole tudo > Run (depois das 2 migrações).
-- Tudo acontece dentro de uma transação que termina em ROLLBACK: nada é gravado.
-- Se chegar ao final, o último resultado é "TODOS OS TESTES DE CÂMBIO PASSARAM".

begin;

insert into auth.users (id, aud, role, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'authenticated', 'authenticated',
   '55555555555@sat.local',
   '{"nome":"Cliente A","cpf":"55555555555","email":"a@teste.com","telefone":"83999990011","nascimento":"1990-01-01","renda":3000,"tipo_renda":"clt"}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'authenticated', 'authenticated',
   '66666666666@sat.local',
   '{"nome":"Cliente B","cpf":"66666666666","email":"b@teste.com","telefone":"83999990012","nascimento":"1990-01-01","renda":3000,"tipo_renda":"clt"}');

-- ---------- Cliente A: CRUD completo nas próprias operações ----------
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  op record;
  n integer;
begin
  -- CREATE: o banco calcula taxa_final e total
  insert into public.exchange_operations (operacao, moeda, quantidade, cotacao, descricao)
  values ('compra', 'USD', 100, 5.0000, 'Viagem');

  select * into op from public.exchange_operations;
  if op.taxa_final <> 5.05 or op.total <> 505.00 then
    raise exception 'FALHOU: cálculo de compra incorreto (taxa %, total %)', op.taxa_final, op.total;
  end if;

  insert into public.exchange_operations (operacao, moeda, quantidade, cotacao)
  values ('venda', 'EUR', 10, 6.0000);
  if (select total from public.exchange_operations where operacao = 'venda') <> 59.40 then
    raise exception 'FALHOU: cálculo de venda incorreto';
  end if;

  -- não consegue gravar um total adulterado
  begin
    insert into public.exchange_operations (operacao, moeda, quantidade, cotacao, total)
    values ('compra', 'USD', 1, 5, 0.01);
    raise exception 'FALHOU: aceitou total enviado pelo cliente';
  exception when generated_always or insufficient_privilege then null;
  end;

  -- valida dados
  begin
    insert into public.exchange_operations (operacao, moeda, quantidade, cotacao)
    values ('compra', 'BTC', 1, 5);
    raise exception 'FALHOU: aceitou moeda inválida';
  exception when check_violation then null;
  end;
  begin
    insert into public.exchange_operations (operacao, moeda, quantidade, cotacao)
    values ('compra', 'USD', -1, 5);
    raise exception 'FALHOU: aceitou quantidade negativa';
  exception when check_violation then null;
  end;

  -- não cria operação em nome de outro usuário
  begin
    insert into public.exchange_operations (user_id, operacao, moeda, quantidade, cotacao)
    values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'compra', 'USD', 1, 5);
    raise exception 'FALHOU: criou operação para outro usuário';
  exception when insufficient_privilege then null;
  end;

  -- UPDATE: quantidade e descrição; o total é recalculado
  update public.exchange_operations set quantidade = 200, descricao = 'Viagem editada'
  where id = op.id;
  if (select total from public.exchange_operations where id = op.id) <> 1010.00 then
    raise exception 'FALHOU: total não foi recalculado no UPDATE';
  end if;

  -- não pode alterar a cotação
  begin
    update public.exchange_operations set cotacao = 1 where id = op.id;
    raise exception 'FALHOU: permitiu alterar a cotação';
  exception when insufficient_privilege then null;
  end;

  -- DELETE
  delete from public.exchange_operations where operacao = 'venda';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FALHOU: não apagou a própria operação'; end if;
end $$;

-- ---------- Cliente B: não vê nem altera as operações de A ----------
reset role;
select set_config('request.jwt.claims',
  '{"sub":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  n integer;
begin
  if (select count(*) from public.exchange_operations) <> 0 then
    raise exception 'FALHOU: cliente B enxerga operações de A';
  end if;

  update public.exchange_operations set descricao = 'Invasor';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU: cliente B editou operação de A'; end if;

  delete from public.exchange_operations;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU: cliente B apagou operação de A'; end if;
end $$;

-- ---------- Visitante (anon): sem acesso ----------
reset role;
set local role anon;

do $$
begin
  perform 1 from public.exchange_operations;
  raise exception 'FALHOU: anon leu exchange_operations';
exception when insufficient_privilege then null;
end $$;

reset role;
select 'TODOS OS TESTES DE CÂMBIO PASSARAM' as resultado;

rollback;
