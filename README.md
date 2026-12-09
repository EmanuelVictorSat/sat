# SAT — Exchange Bank

Sistema Web acadêmico para simulação de serviços financeiros, com foco em câmbio de moedas e empréstimos.

O SAT tem como objetivo reunir funcionalidades financeiras básicas em uma única plataforma, aplicando conceitos de Engenharia de Software e desenvolvimento Web.

> **Aviso:** Todas as operações são simuladas e não envolvem movimentação de dinheiro real.

## Versões do projeto

- **Versão 1:** protótipo em Next.js que simulava cadastro, login e dados usando o `localStorage` do navegador.
- **Versão 2:** **implementa o Supabase no lugar do `localStorage`**. A autenticação (cadastro, login e logout) e a persistência dos dados (perfis e solicitações de empréstimo) agora ficam em um banco PostgreSQL real, protegido por RLS, e as rotas privadas são protegidas no servidor.
- **Versão 2.1 (esta — Projeto 1.2):** histórico de operações de câmbio com **CRUD completo**, simulador de câmbio com React Hook Form + Zod, notificações globais com **Zustand**, componentes reutilizáveis (`Card`, `ConfirmButton`, `Toaster`) e telas de carregamento/erro do App Router. O roteiro da apresentação está em [`APRESENTACAO.md`](APRESENTACAO.md).

## 1. Ideia, Objetivo Principal & Público-Alvo

O SAT — Exchange Bank é uma aplicação Web que permite simular operações financeiras, como conversão de moedas e solicitação de empréstimos.

- **Objetivo:** desenvolver um sistema que aplique conceitos de programação, regras de negócio e persistência de dados.
- **Público-alvo:** estudantes e pessoas interessadas em conhecer operações financeiras básicas por meio de simulações.
- **Problema:** o controle manual de conversões e operações financeiras pode dificultar a organização dos dados e os cálculos.
- **Solução:** centralizar as principais operações em uma interface simples e organizada.

## 2. Benchmarking (Análise Comparativa)

| Funcionalidade | SAT | Wise | Nubank |
|---|---|---|---|
| Consulta de cotações | Sim | Sim | Conforme serviços disponíveis |
| Conversão de moedas | Simulação | Serviço real | Conforme serviços disponíveis |
| Consulta de saldos | Planejada | Sim | Sim |
| Empréstimos | Simulação | Não é o foco principal | Conforme produtos disponíveis |

O SAT tem finalidade acadêmica e não realiza operações financeiras reais.

Referências: [Wise](https://wise.com/) · [Nubank](https://nubank.com.br/)

## 3. Equipe

**Emanuel Victor Ribeiro Saturnino**

- **Matrícula:** 202524320013
- **GitHub:** [EmanuelVictorSat](https://github.com/EmanuelVictorSat)
- **LinkedIn:** pendente de inclusão.

Projeto desenvolvido individualmente.

## 4. Documentação & Recursos

- **Repositório:** [SAT — Exchange Bank](https://github.com/EmanuelVictorSat/sat)
- **Pitch:** pendente.
- **Protótipos:** pendentes.
- **Quadro Kanban:** [Disponível no Github projects](https://github.com/EmanuelVictorSat/sat/projects).
- **Documentação complementar:** a organizar na pasta `docs/`.

## 5. Páginas / Telas da Aplicação

Rotas do App Router (`src/app`):

- Página inicial: `/`
- Login: `/login`
- Cadastro: `/cadastro`
- Câmbio: `/cambio`
- Empréstimos: `/emprestimos`
- Dashboard (**rota protegida**, exige login): `/dashboard`
- Meu perfil (**rota protegida**): `/perfil` — saldos, extrato e dados pessoais

## 6. Funcionalidades

**Implementadas**

- Cadastro, login e logout de clientes (Supabase Auth, login por CPF e senha).
- Proteção de rotas: o `/dashboard` só abre com sessão válida, e `/login` e `/cadastro` redirecionam quem já está logado.
- Consulta de cotações ao vivo (AwesomeAPI) com cache e atualização automática.
- Simulação de câmbio de USD e EUR para BRL (compra e venda, com taxa de serviço simulada), validada com React Hook Form + Zod.
- Histórico de câmbio: o usuário logado salva simulações e depois edita ou exclui no dashboard.
- **Carteira com saldos** em Real, Dólar, Euro e Empréstimos. O saldo em reais começa com o valor informado no cadastro; dólar e euro começam zerados.
- **Compra e venda de moeda** no `/cambio` ("Comprar agora" / "Vender agora"), que atualizam os saldos na hora.
- **Empréstimos creditam o valor em reais** e somam no card "Empréstimos". Cancelar estorna o valor, se ainda houver saldo.
- **Extrato** em `/perfil` com filtros: todas, compras, vendas e empréstimos.
- Avisos (toasts) de sucesso e erro em todas as operações, com confirmação em dois cliques antes de apagar.
- Simulação de empréstimos e cálculo de parcelas.
- **CRUD no Supabase:**
  - `loan_requests`: **criar** (solicitar na tela de empréstimos), **ler** e **apagar/cancelar** (no dashboard).
  - `profiles`: **ler** e **atualizar** (nome, telefone, renda e tipo de renda, no dashboard).
  - `exchange_operations` (**CRUD completo**): **criar** (botão "Salvar simulação" em `/cambio`), **ler**, **atualizar** (quantidade e descrição) e **apagar** (no dashboard). A taxa final e o total são calculados pelo banco (colunas geradas), então o front-end não consegue gravar valores adulterados.

**Planejadas**

- Acompanhamento e pagamento simulado de parcelas.

## 7. Dados e segurança

- As cotações vêm da **AwesomeAPI**. Se ela falhar, o sistema usa valores de referência.
- Os dados de usuários e solicitações ficam no **Supabase (PostgreSQL)**.
- **Saldos só mudam dentro do banco:** o usuário apenas lê `wallets` e `transactions`. Compra e venda passam pela função `realizar_cambio` (chamada com `supabase.rpc`), e os empréstimos por um gatilho. Os dois travam a carteira (`FOR UPDATE`) e impedem saldo negativo.
- O Supabase Auth autentica por e-mail; para manter o login por CPF, cada conta usa o e-mail sintético `<cpf>@<domínio>` (o e-mail real fica em `public.profiles`).
- A segurança dos dados vem da **RLS (Row Level Security)**: cada usuário só enxerga e altera os próprios registros. O front-end usa apenas a chave pública (*publishable*).
- As operações e os saldos são fictícios, mesmo quando são usadas cotações reais.

## 8. Tecnologias

- **Next.js 16 (App Router), React 19 e TypeScript (strict):** interface e roteamento.
- **Supabase (`@supabase/ssr` e `@supabase/supabase-js`):** autenticação e banco de dados.
- **React Hook Form + Zod (`@hookform/resolvers`):** formulários e validação (inclui expressões regulares para CPF, telefone, e-mail, senha e renda).
- **TanStack Query:** consultas ao servidor, cache, mutações e atualização otimista.
- **Context API (`AuthProvider`) e `useState`:** estado de autenticação e estado local dos componentes.
- **Zustand:** estado global de notificações (`src/stores/toast-store.ts`), lido pelo `<Toaster />` do layout.
- **Tailwind CSS 4:** estilos, com a identidade visual (preto, branco, verde-limão e fonte Orbitron) definida em `src/app/globals.css`.
- **Biome:** lint, formatação e organização de imports.
- **AwesomeAPI:** cotações de moedas.

## 9. Executando o projeto

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:3000
npm run build      # build de produção
npm run start      # serve o build de produção
npm run typecheck  # tsc --noEmit
npm run check      # Biome (lint + formatação)
npm run check:fix  # aplica as correções automáticas do Biome
```

### Configurando o Supabase

1. Crie um projeto no [Supabase](https://supabase.com).
2. Copie `.env.example` para `.env.local` e preencha a URL e a chave **publishable** (nunca a secret). Reinicie o `npm run dev`.
3. Em **Authentication > Providers > Email**, desative **Confirm email** (o login usa um e-mail sintético `<cpf>@<NEXT_PUBLIC_AUTH_EMAIL_DOMAIN>`, que não recebe mensagens).
4. No **SQL Editor**, rode, nesta ordem:
   1. `supabase/migrations/20261204000000_init_profiles_loans.sql`
   2. `supabase/migrations/20261208000000_exchange_operations.sql`
   3. `supabase/migrations/20261209000000_wallets_transactions.sql`
   4. `supabase/tests/rls_test.sql` (deve terminar com "TODOS OS TESTES PASSARAM")
   5. `supabase/tests/rls_exchange_test.sql` (deve terminar com "TODOS OS TESTES DE CÂMBIO PASSARAM")
   6. `supabase/tests/rls_wallet_test.sql` (deve terminar com "TODOS OS TESTES DE CARTEIRA PASSARAM")

   Os testes rodam dentro de uma transação com `ROLLBACK` e não gravam nada.

## 10. Estrutura de pastas

```
src/
  app/              rotas do App Router (páginas), layout global, error.tsx,
                    dashboard/loading.tsx e globals.css
  components/
    layout/         Header, Footer, NavLink, PageContainer, PageHeader
    ui/             Button, Card, ConfirmButton, TextField/SelectField,
                    FormAlert, TextLink, Toaster
  features/         telas e regras por assunto
    auth/           formulários de login e cadastro, botão de logout
    cambio/         cotações, simulador, resultado e histórico (lista + edição)
    loans/          opções, simulação, solicitação e lista de empréstimos
    dashboard/      dashboard e cartão de perfil (visualização e edição)
    perfil/         página "Meu perfil"
    wallet/         cards de saldo e extrato de operações
  hooks/            hooks do TanStack Query (perfil, empréstimos e câmbio)
  providers/        QueryProvider e AuthProvider (Context API)
  schemas/          schemas Zod e expressões regulares de validação
  services/         acesso ao Supabase (auth, perfil, empréstimos, câmbio e carteira)
  stores/           stores do Zustand (notificações)
  types/            tipos dos modelos do banco
  lib/              utilitários (formatação, máscaras, datas) e clientes Supabase
    supabase/       clientes do navegador e do servidor, e sessão do proxy
  proxy.ts          renova a sessão e protege rotas
  styles/           cambio.css, importado pela rota /cambio
supabase/           migrações SQL (tabelas, gatilho, RLS) e testes de RLS
```

---

**Projeto acadêmico de Engenharia de Software.** Todas as operações financeiras são simuladas.
