-- SAT — Exchange Bank
-- Etapa 4: histórico de operações de câmbio (CRUD completo) e políticas RLS.
-- Como aplicar: rode DEPOIS de 20261204000000_init_profiles_loans.sql
-- (Supabase Dashboard > SQL Editor > New query > cole tudo > Run).
-- Projeto acadêmico: nenhuma operação financeira real é feita aqui.

-- ============================================================
-- 1) TABELA
-- ============================================================
-- O app envia só operação, moeda, quantidade, cotação e descrição.
-- A taxa final e o total são calculados PELO BANCO (colunas geradas),
-- então o front-end não consegue gravar um total adulterado.
create table public.exchange_operations (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  operacao      text not null check (operacao in ('compra', 'venda')),
  moeda         text not null check (moeda in ('USD', 'EUR')),
  quantidade    numeric(12, 2) not null check (quantidade > 0 and quantidade <= 1000000),
  cotacao       numeric(10, 4) not null check (cotacao > 0 and cotacao < 100),
  taxa_servico  numeric(5, 4) not null default 0.01 check (taxa_servico = 0.01),
  taxa_final    numeric(10, 4) generated always as (
                  round(cotacao * case when operacao = 'compra' then 1 + taxa_servico else 1 - taxa_servico end, 4)
                ) stored,
  total         numeric(16, 2) generated always as (
                  round(quantidade * cotacao * case when operacao = 'compra' then 1 + taxa_servico else 1 - taxa_servico end, 2)
                ) stored,
  descricao     text check (descricao is null or char_length(btrim(descricao)) between 1 and 80),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index exchange_operations_user_id_idx
  on public.exchange_operations (user_id, created_at desc);

-- Mantém updated_at atualizado em cada UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger exchange_operations_set_updated_at
  before update on public.exchange_operations
  for each row execute function public.set_updated_at();

-- ============================================================
-- 2) PERMISSÕES + RLS
-- ============================================================
alter table public.exchange_operations enable row level security;
revoke all on public.exchange_operations from anon, authenticated;

-- CREATE, READ e DELETE da linha inteira; UPDATE apenas de quantidade e descrição
-- (operação, moeda e cotação ficam congeladas como foram simuladas).
grant select, insert, delete on public.exchange_operations to authenticated;
grant update (quantidade, descricao) on public.exchange_operations to authenticated;

create policy "exchange_operations_select_own"
  on public.exchange_operations for select to authenticated
  using (user_id = (select auth.uid()));

create policy "exchange_operations_insert_own"
  on public.exchange_operations for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "exchange_operations_update_own"
  on public.exchange_operations for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "exchange_operations_delete_own"
  on public.exchange_operations for delete to authenticated
  using (user_id = (select auth.uid()));
