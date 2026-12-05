-- SAT — Exchange Bank
-- Etapa 3: perfis, pedidos de empréstimo e políticas RLS.
-- Como aplicar: Supabase Dashboard > SQL Editor > New query > cole tudo > Run.
-- (Também funciona com a Supabase CLI: `supabase db push`.)
-- Projeto acadêmico: nenhuma operação financeira real é feita aqui.

-- ============================================================
-- 1) PERFIS (1 linha por usuário do Supabase Auth)
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  nome        text not null check (char_length(btrim(nome)) >= 3),
  cpf         text not null unique check (cpf ~ '^[0-9]{11}$'),
  email       text not null check (email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  telefone    text not null check (telefone ~ '^[0-9]{10,11}$'),
  nascimento  date not null check (nascimento <= (current_date - interval '18 years')::date),
  renda       numeric(12, 2) not null check (renda >= 0),
  tipo_renda  text not null check (tipo_renda in ('clt', 'servidor', 'aposentado', 'autonomo', 'outros')),
  created_at  timestamptz not null default now()
);

-- E-mail único sem diferenciar maiúsculas/minúsculas (regra que existia no legacy).
create unique index profiles_email_unique on public.profiles (lower(email));

-- ============================================================
-- 2) GATILHO: cria o perfil quando o usuário se cadastra no Auth
-- ============================================================
-- O app envia os dados do cadastro em raw_user_meta_data. O gatilho roda com
-- privilégios do dono da função (security definer), então o front-end nunca
-- precisa de permissão de INSERT em public.profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta  jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_cpf text  := meta ->> 'cpf';
begin
  -- A conta de acesso é <cpf>@<domínio>: o CPF do e-mail tem de bater com o do perfil.
  -- Impede cadastrar um perfil com o CPF de outra pessoa.
  if v_cpf is null or split_part(new.email, '@', 1) is distinct from v_cpf then
    raise exception 'E-mail de acesso inconsistente com o CPF informado.';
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

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 3) PEDIDOS DE EMPRÉSTIMO (simulados)
-- ============================================================
create table public.loan_requests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  valor          numeric(12, 2) not null,
  parcelas       integer not null,
  valor_parcela  numeric(12, 2) not null,
  status         text not null default 'Solicitação simulada'
                   check (status in ('Solicitação simulada')),
  created_at     timestamptz not null default now(),
  -- Só as 3 ofertas da tela de empréstimos são aceitas: impede valores adulterados.
  constraint loan_requests_oferta_valida check (
    (valor, parcelas, valor_parcela) in (
      (10000.00, 12, 950.00),
      (50000.00, 24, 2800.00),
      (100000.00, 48, 2900.00)
    )
  )
);

create index loan_requests_user_id_idx on public.loan_requests (user_id, created_at desc);

-- ============================================================
-- 4) PERMISSÕES + RLS
-- ============================================================
-- Primeiro tiramos tudo; depois liberamos só o necessário, sempre filtrado pela RLS.
alter table public.profiles      enable row level security;
alter table public.loan_requests enable row level security;

revoke all on public.profiles      from anon, authenticated;
revoke all on public.loan_requests from anon, authenticated;

-- profiles: o usuário lê o próprio perfil e edita apenas campos não sensíveis.
-- (cpf, email e nascimento ficam imutáveis pelo app; INSERT/DELETE não são liberados.)
grant select on public.profiles to authenticated;
grant update (nome, telefone, renda, tipo_renda) on public.profiles to authenticated;

create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- loan_requests: cada usuário vê, cria e cancela (apaga) apenas os próprios pedidos.
-- UPDATE não é liberado por enquanto (nenhuma tela altera pedidos).
grant select, insert, delete on public.loan_requests to authenticated;

create policy "loan_requests_select_own"
  on public.loan_requests for select to authenticated
  using (user_id = (select auth.uid()));

create policy "loan_requests_insert_own"
  on public.loan_requests for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'Solicitação simulada'
  );

create policy "loan_requests_delete_own"
  on public.loan_requests for delete to authenticated
  using (user_id = (select auth.uid()));
