-- SAT — testes de RLS e do gatilho.
-- Como rodar: SQL Editor > New query > cole tudo > Run.
-- Tudo acontece dentro de uma transação que termina em ROLLBACK: nada é gravado.
-- Se algum teste falhar, o script para com a mensagem "FALHOU: ...".
-- Se chegar ao final, o último resultado é "TODOS OS TESTES PASSARAM".

begin;

-- ---------- Preparação: 2 usuários de teste (o gatilho cria os perfis) ----------
insert into auth.users (id, aud, role, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated',
   '11111111111@sat.local',
   '{"nome":"Usuario Um","cpf":"11111111111","email":"um@teste.com","telefone":"83999990001","nascimento":"1990-01-01","renda":3000,"tipo_renda":"clt"}'),
  ('22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated',
   '22222222222@sat.local',
   '{"nome":"Usuario Dois","cpf":"22222222222","email":"dois@teste.com","telefone":"83999990002","nascimento":"1991-02-02","renda":4000,"tipo_renda":"autonomo"}');

do $$
begin
  if (select count(*) from public.profiles) <> 2 then
    raise exception 'FALHOU: o gatilho não criou os 2 perfis';
  end if;
end $$;

-- ---------- Gatilho: rejeita dados inválidos ----------
do $$
begin
  -- e-mail de acesso não bate com o CPF dos metadados
  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data) values
      (gen_random_uuid(), 'authenticated', 'authenticated', '99999999999@sat.local',
       '{"nome":"Fulano Tal","cpf":"33333333333","email":"f@t.com","telefone":"83999990003","nascimento":"1990-01-01","renda":1,"tipo_renda":"clt"}');
    raise exception 'FALHOU: aceitou e-mail de acesso diferente do CPF';
  exception when raise_exception then
    if sqlerrm like 'FALHOU%' then raise; end if;
  end;

  -- menor de 18 anos
  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data) values
      (gen_random_uuid(), 'authenticated', 'authenticated', '44444444444@sat.local',
       jsonb_build_object('nome','Menor Idade','cpf','44444444444','email','m@t.com','telefone','83999990004',
                          'nascimento', (current_date - interval '10 years')::date, 'renda',1,'tipo_renda','clt'));
    raise exception 'FALHOU: aceitou menor de 18 anos';
  exception when check_violation then null;
  end;

  -- CPF duplicado
  begin
    insert into auth.users (id, aud, role, email, raw_user_meta_data) values
      (gen_random_uuid(), 'authenticated', 'authenticated', '11111111111@outro.com',
       '{"nome":"Clone Um","cpf":"11111111111","email":"c@t.com","telefone":"83999990005","nascimento":"1990-01-01","renda":1,"tipo_renda":"clt"}');
    raise exception 'FALHOU: aceitou CPF duplicado';
  exception when unique_violation then null;
  end;
end $$;

-- ---------- Usuário 1 ----------
select set_config('request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
set local role authenticated;

do $$
begin
  insert into public.loan_requests (valor, parcelas, valor_parcela) values (10000, 12, 950);

  if (select count(*) from public.loan_requests) <> 1 then
    raise exception 'FALHOU: usuário 1 deveria ver o próprio pedido';
  end if;
  if (select count(*) from public.profiles) <> 1 then
    raise exception 'FALHOU: usuário 1 deveria ver só o próprio perfil';
  end if;

  -- não pode criar pedido em nome de outro usuário
  begin
    insert into public.loan_requests (user_id, valor, parcelas, valor_parcela)
    values ('22222222-2222-2222-2222-222222222222', 10000, 12, 950);
    raise exception 'FALHOU: criou pedido para outro usuário';
  exception when insufficient_privilege then null;
  end;

  -- não pode adulterar a oferta
  begin
    insert into public.loan_requests (valor, parcelas, valor_parcela) values (100000, 12, 1);
    raise exception 'FALHOU: aceitou oferta adulterada';
  exception when check_violation then null;
  end;

  -- não pode alterar status nem pedidos (sem UPDATE liberado)
  begin
    update public.loan_requests set valor_parcela = 1;
    raise exception 'FALHOU: permitiu UPDATE em loan_requests';
  exception when insufficient_privilege then null;
  end;

  -- não pode alterar CPF; pode alterar o nome
  begin
    update public.profiles set cpf = '22222222222';
    raise exception 'FALHOU: permitiu alterar o CPF';
  exception when insufficient_privilege then null;
  end;
  update public.profiles set nome = 'Usuario Um Editado';
  if (select nome from public.profiles) <> 'Usuario Um Editado' then
    raise exception 'FALHOU: não conseguiu editar o próprio nome';
  end if;

  -- não pode inserir/apagar perfis
  begin
    delete from public.profiles;
    raise exception 'FALHOU: permitiu DELETE em profiles';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---------- Usuário 2: não enxerga nem mexe nos dados do usuário 1 ----------
reset role;
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
set local role authenticated;

do $$
declare
  n integer;
begin
  if (select count(*) from public.loan_requests) <> 0 then
    raise exception 'FALHOU: usuário 2 enxerga pedidos do usuário 1';
  end if;
  if (select count(*) from public.profiles where id = '11111111-1111-1111-1111-111111111111') <> 0 then
    raise exception 'FALHOU: usuário 2 enxerga o perfil do usuário 1';
  end if;

  delete from public.loan_requests;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU: usuário 2 apagou pedido do usuário 1'; end if;

  update public.profiles set nome = 'Invasor' where id = '11111111-1111-1111-1111-111111111111';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU: usuário 2 editou perfil do usuário 1'; end if;

  -- o próprio usuário 2 consegue criar e cancelar o seu pedido
  insert into public.loan_requests (valor, parcelas, valor_parcela) values (50000, 24, 2800);
  delete from public.loan_requests;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FALHOU: usuário 2 não conseguiu cancelar o próprio pedido'; end if;
end $$;

-- ---------- Visitante (anon): sem acesso a nada ----------
reset role;
set local role anon;

do $$
begin
  begin
    perform 1 from public.profiles;
    raise exception 'FALHOU: anon leu profiles';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from public.loan_requests;
    raise exception 'FALHOU: anon leu loan_requests';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;
select 'TODOS OS TESTES PASSARAM' as resultado;

rollback;
