# Supabase (autenticação e banco)

O SAT usa o Supabase para autenticação (Auth) e persistência (PostgreSQL), com
RLS ligado: cada usuário só lê e grava os próprios dados.

## Configuração

1. Crie um projeto no [Supabase](https://supabase.com).
2. Copie `.env.example` para `.env.local` e preencha a URL e a chave
   **publishable** (nunca a secret/service_role). Reinicie o `npm run dev`.
3. **Authentication > Providers > Email:** desative **Confirm email**.
4. **SQL Editor:** rode `migrations/20261204000000_init_profiles_loans.sql` e,
   depois, `tests/rls_test.sql` (deve terminar em "TODOS OS TESTES PASSARAM";
   não grava nada).

## Como funciona o login por CPF

O Supabase Auth autentica por e-mail. Cada conta usa o e-mail sintético
`<cpf>@<NEXT_PUBLIC_AUTH_EMAIL_DOMAIN>`; o e-mail real fica em `public.profiles`.
O perfil é criado por um gatilho no banco (`handle_new_user`), que também
confere que o CPF do e-mail de acesso é o mesmo do perfil.

Se o cadastro falhar com `email_address_invalid` no console, o Supabase recusou o
domínio: troque `NEXT_PUBLIC_AUTH_EMAIL_DOMAIN` por um domínio que você controla
(nenhum e-mail é enviado).

## Tabelas

- `profiles`: dados do cliente (1 por usuário). O usuário lê o próprio perfil e
  edita só nome, telefone, renda e tipo de renda.
- `loan_requests`: pedidos de empréstimo simulados. O banco só aceita as 3 ofertas
  de `src/lib/loans.ts`. O usuário vê, cria e apaga só os próprios pedidos.
