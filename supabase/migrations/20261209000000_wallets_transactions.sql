-- SAT — Exchange Bank
-- Etapa 5: carteira (saldos em BRL, USD, EUR e empréstimos) e extrato de operações.
-- Como aplicar: rode DEPOIS das migrações anteriores (SQL Editor > New query > Run).
-- Projeto acadêmico: todos os saldos são fictícios.
--
-- Regra de segurança: o usuário só LÊ a própria carteira e o próprio extrato.
-- Toda alteração de saldo acontece no banco, em funções/gatilhos security definer,
-- que travam a carteira (FOR UPDATE) e impedem saldo negativo.

-- ============================================================
-- 1) TABELAS
-- ============================================================
create table public.wallets (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  brl         numeric(14, 2) not null default 0 check (brl >= 0),
  usd         numeric(14, 2) not null default 0 check (usd >= 0),
  eur         numeric(14, 2) not null default 0 check (eur >= 0),
  emprestimo  numeric(14, 2) not null default 0 check (emprestimo >= 0),
  updated_at  timestamptz not null default now()
);

create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  tipo        text not null check (tipo in (
                'saldo_inicial', 'emprestimo', 'cancelamento_emprestimo', 'compra', 'venda')),
  moeda       text check (moeda in ('USD', 'EUR')),
  quantidade  numeric(14, 2),
  cotacao     numeric(10, 4),
  -- Efeito em reais: positivo entra na conta, negativo sai.
  valor_brl   numeric(14, 2) not null,
  descricao   text,
  created_at  timestamptz not null default now()
);

create index transactions_user_id_idx on public.transactions (user_id, created_at desc);

alter table public.wallets      enable row level security;
alter table public.transactions enable row level security;
revoke all on public.wallets      from anon, authenticated;
revoke all on public.transactions from anon, authenticated;

grant select on public.wallets      to authenticated;
grant select on public.transactions to authenticated;

create policy "wallets_select_own" on public.wallets for select to authenticated
  using (user_id = (select auth.uid()));
create policy "transactions_select_own" on public.transactions for select to authenticated
  using (user_id = (select auth.uid()));

-- ============================================================
-- 2) CADASTRO: cria a carteira com o saldo inicial informado
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta    jsonb   := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_cpf   text    := meta ->> 'cpf';
  v_saldo numeric := coalesce((meta ->> 'saldo_inicial')::numeric, 0);
begin
  if v_cpf is null or split_part(new.email, '@', 1) is distinct from v_cpf then
    raise exception 'E-mail de acesso inconsistente com o CPF informado.';
  end if;

  if v_saldo < 0 or v_saldo > 1000000 or v_saldo <> round(v_saldo, 2) then
    raise exception 'Saldo inicial inválido.' using errcode = 'check_violation';
  end if;

  insert into public.profiles (id, nome, cpf, email, telefone, nascimento, renda, tipo_renda)
  values (
    new.id,
    btrim(meta ->> 'nome'),
    v_cpf,
    lower(btrim(meta ->> 'email')),
    meta ->> 'telefone',
    (meta ->> 'nascimento')::date,
    (meta ->> 'renda')::numeric,
    meta ->> 'tipo_renda'
  );

  insert into public.wallets (user_id, brl) values (new.id, v_saldo);

  if v_saldo > 0 then
    insert into public.transactions (user_id, tipo, valor_brl, descricao)
    values (new.id, 'saldo_inicial', v_saldo, 'Saldo inicial do cadastro');
  end if;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Contas criadas antes desta migração ganham carteira zerada.
insert into public.wallets (user_id)
select id from public.profiles
on conflict (user_id) do nothing;

-- ============================================================
-- 3) EMPRÉSTIMOS: creditam (ou estornam) o valor na carteira
-- ============================================================
create or replace function public.handle_loan_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_brl numeric;
begin
  if tg_op = 'INSERT' then
    update public.wallets
       set brl = brl + new.valor, emprestimo = emprestimo + new.valor, updated_at = now()
     where user_id = new.user_id;

    insert into public.transactions (user_id, tipo, valor_brl, descricao)
    values (new.user_id, 'emprestimo', new.valor,
            format('%s parcelas de R$ %s', new.parcelas, new.valor_parcela));
    return new;
  end if;

  -- DELETE (cancelamento): só se o valor ainda estiver disponível em reais.
  select brl into v_brl from public.wallets where user_id = old.user_id for update;
  if v_brl < old.valor then
    raise exception 'Saldo em reais insuficiente para cancelar este empréstimo.'
      using errcode = 'P0001';
  end if;

  update public.wallets
     set brl = brl - old.valor, emprestimo = emprestimo - old.valor, updated_at = now()
   where user_id = old.user_id;

  insert into public.transactions (user_id, tipo, valor_brl, descricao)
  values (old.user_id, 'cancelamento_emprestimo', -old.valor, 'Empréstimo cancelado');
  return old;
end;
$$;

revoke execute on function public.handle_loan_change() from public, anon, authenticated;

create trigger loan_requests_wallet
  after insert or delete on public.loan_requests
  for each row execute function public.handle_loan_change();

-- ============================================================
-- 4) CÂMBIO: compra e venda de USD/EUR com a carteira
-- ============================================================
-- Chamada pelo app via supabase.rpc('realizar_cambio', {...}).
-- A cotação vem da AwesomeAPI no navegador; o banco aceita só valores plausíveis.
create or replace function public.realizar_cambio(
  p_operacao   text,
  p_moeda      text,
  p_quantidade numeric,
  p_cotacao    numeric
)
returns public.transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_w     public.wallets;
  v_total numeric(14, 2);
  v_saldo numeric;
  v_delta numeric;
  v_tx    public.transactions;
begin
  if v_uid is null then
    raise exception 'Sessão expirada. Entre novamente.' using errcode = 'P0001';
  end if;
  if p_operacao not in ('compra', 'venda') or p_moeda not in ('USD', 'EUR') then
    raise exception 'Operação inválida.' using errcode = 'P0001';
  end if;
  if p_quantidade is null or p_quantidade <= 0 or p_quantidade > 1000000
     or p_quantidade <> round(p_quantidade, 2) then
    raise exception 'Quantidade inválida.' using errcode = 'P0001';
  end if;
  if p_cotacao is null or p_cotacao < 1 or p_cotacao > 20 then
    raise exception 'Cotação fora do intervalo aceito.' using errcode = 'P0001';
  end if;

  select * into v_w from public.wallets where user_id = v_uid for update;
  if not found then
    raise exception 'Carteira não encontrada.' using errcode = 'P0001';
  end if;

  v_saldo := case p_moeda when 'USD' then v_w.usd else v_w.eur end;

  if p_operacao = 'compra' then
    v_total := round(p_quantidade * p_cotacao * 1.01, 2);
    if v_w.brl < v_total then
      raise exception 'Saldo em reais insuficiente para esta compra.' using errcode = 'P0001';
    end if;
    v_delta := p_quantidade;
  else
    v_total := round(p_quantidade * p_cotacao * 0.99, 2);
    if v_saldo < p_quantidade then
      raise exception 'Saldo em % insuficiente para esta venda.', p_moeda using errcode = 'P0001';
    end if;
    v_delta := -p_quantidade;
  end if;

  update public.wallets
     set brl = brl + case when p_operacao = 'compra' then -v_total else v_total end,
         usd = usd + case when p_moeda = 'USD' then v_delta else 0 end,
         eur = eur + case when p_moeda = 'EUR' then v_delta else 0 end,
         updated_at = now()
   where user_id = v_uid;

  insert into public.transactions (user_id, tipo, moeda, quantidade, cotacao, valor_brl)
  values (v_uid, p_operacao, p_moeda, p_quantidade, p_cotacao,
          case when p_operacao = 'compra' then -v_total else v_total end)
  returning * into v_tx;

  return v_tx;
end;
$$;

revoke execute on function public.realizar_cambio(text, text, numeric, numeric) from public, anon;
grant execute on function public.realizar_cambio(text, text, numeric, numeric) to authenticated;
