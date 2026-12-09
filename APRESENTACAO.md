# Roteiro da apresentação — Projeto 1.2 (Front-end React)

Para cada critério: **o que dizer**, **onde está no código** e **o que mostrar rodando**.
Antes de começar, deixe um usuário já cadastrado e o app aberto em `npm run dev`.

---

## 1. Arquitetura e organização (2,0)

**O que dizer:** Next.js 16 com App Router e TypeScript em modo `strict`. Cada pasta tem uma única responsabilidade, e o fluxo de dados é sempre o mesmo:

```
página (app/)  →  feature (features/)  →  hook (hooks/)  →  service (services/)  →  Supabase
                       ↑ usa                    ↑ TanStack Query     ↑ única camada que fala com o banco
                  components/ui              schemas/ (Zod) valida antes
```

**Onde mostrar:**
- `src/app/` — só rotas, metadados e composição. Arquivos especiais do App Router: `layout.tsx`, `not-found.tsx`, `error.tsx` e `dashboard/loading.tsx`.
- `src/features/` — telas agrupadas por assunto (`auth`, `cambio`, `loans`, `dashboard`).
- `src/services/` — **única** camada que chama o Supabase (ex.: `exchange.service.ts`).
- `src/hooks/` — hooks do TanStack Query que envolvem os services.
- `src/schemas/` — schemas Zod e expressões regulares.
- `src/stores/`, `src/providers/`, `src/types/`, `src/lib/`.
- `tsconfig.json` (`strict: true`, alias `@/*`) e `biome.json` (lint e formatação).

**Demonstração:** abra a árvore de pastas e siga uma funcionalidade de ponta a ponta: `features/cambio/exchange-history.tsx` → `hooks/use-exchange-operations.ts` → `services/exchange.service.ts` → `supabase/migrations/20261208000000_exchange_operations.sql`.

---

## 2. Back-end e autenticação com Supabase (2,0)

**O que dizer:** O Supabase Auth faz login, cadastro e logout. Os dados ficam no PostgreSQL com RLS, então cada usuário só acessa as próprias linhas. As rotas são protegidas em duas camadas.

**Onde mostrar:**
| Fluxo | Arquivo |
|---|---|
| Cadastro / login / logout | `src/services/auth.service.ts` |
| Login por CPF (e-mail sintético) | `src/lib/auth.ts` |
| Perfil criado por gatilho no cadastro | migration `..._init_profiles_loans.sql` (`handle_new_user`) |
| Proteção de rotas, camada 1 (proxy) | `src/proxy.ts` + `src/lib/supabase/proxy.ts` |
| Proteção de rotas, camada 2 (servidor) | `src/app/dashboard/page.tsx` (`getUser()` + `redirect`) |
| Clientes Supabase (navegador/servidor) | `src/lib/supabase/client.ts`, `server.ts` |
| RLS e permissões por coluna | `supabase/migrations/*.sql` |
| Testes de segurança | `supabase/tests/rls_test.sql`, `rls_exchange_test.sql` |

**CRUD — destaque para `exchange_operations` (completo):**
- **C**reate — `/cambio` → "Salvar simulação"
- **R**ead — dashboard → "Histórico de câmbio"
- **U**pdate — "Editar" (quantidade e descrição; o **banco recalcula o total**)
- **D**elete — "Excluir" (com confirmação)

Também há `loan_requests` (create, read, delete) e `profiles` (read, update).

**Carteira (`wallets` + `transactions`):** o saldo nunca é alterado pelo front-end. Compra e venda chamam a função `realizar_cambio` via `supabase.rpc` (`services/wallet.service.ts`), que confere o saldo, atualiza a carteira e grava o extrato numa única transação. O empréstimo credita os reais por um gatilho (`handle_loan_change`). As regras de negócio que vêm do banco ("Saldo insuficiente...") aparecem para o usuário pelo `dbBusinessMessage`.

**Demonstração:**
1. Acesse `/dashboard` sem login → redireciona para `/login?next=/dashboard`.
2. Faça o cadastro → login → volta ao dashboard.
3. Faça o CRUD do câmbio inteiro.
4. Clique em "Sair" e tente voltar ao `/dashboard`: o acesso é bloqueado.
5. Mostre a carteira: em `/cambio`, compre dólares e veja os cards mudarem; peça um empréstimo e veja o saldo em reais subir; abra `/perfil` e filtre o extrato.
6. (Opcional) Rode `rls_exchange_test.sql` no SQL Editor e mostre o resultado "TODOS OS TESTES DE CÂMBIO PASSARAM".

---

## 3. Componentes React e interface (2,0)

**O que dizer:** Tailwind CSS 4 com tokens de tema próprios (`@theme` em `globals.css`: preto, branco, verde-limão, fonte Orbitron). Não usamos shadcn/ui: montamos um conjunto próprio de componentes no mesmo estilo (o critério aceita "Tailwind e/ou shadcn").

**Componentes reutilizados (`src/components/ui`):**
| Componente | Onde é reutilizado |
|---|---|
| `TextField` / `SelectField` | todos os formulários (login, cadastro, perfil, simulador, edição de câmbio) |
| `Button` / `ButtonLink` (variantes `primary`, `outline`, `danger`) | app inteiro |
| `Card` | perfil, empréstimos, histórico de câmbio e extrato |
| `BalanceCards` (normal e `compact`) | dashboard, `/perfil` e simulador de câmbio |
| `ConfirmButton` | cancelar empréstimo e excluir operação de câmbio |
| `FormAlert`, `Toaster`, `TextLink` | feedback e navegação |
| `LoanOptions` (variantes `light`/`dark`) | página inicial e `/emprestimos` |

**Responsividade e UX:** grids que viram uma coluna no celular (`sm:grid-cols-2`), tipografia fluida com `clamp()`, header que reorganiza a navegação, skeleton de carregamento (`dashboard/loading.tsx`), página de erro amigável (`error.tsx`), acessibilidade (`aria-invalid`, `aria-describedby`, `role="alert"`, `aria-live`).

**Demonstração:** abra o DevTools no modo celular (390 px) em `/cambio` e no `/dashboard`.

---

## 4. Formulários e validação (2,0)

**O que dizer:** Todos os formulários usam **React Hook Form** com **Zod** (via `zodResolver`). As **expressões regulares** ficam centralizadas no objeto `REGEX`, e os erros aparecem embaixo de cada campo. O banco repete as validações com `CHECK`s, para que ninguém consiga passar por cima delas.

**Onde mostrar:**
- `src/schemas/fields.ts` — objeto `REGEX` (nome, CPF, telefone, e-mail, senha, renda, data, **quantidade**, **descrição**) e campos reutilizáveis.
- `src/schemas/auth.ts` — `refine` de "senhas não coincidem" e aceite dos termos.
- `src/schemas/cambio.ts` — `simuladorSchema` e `operacaoEditSchema`.
- `src/lib/masks.ts` — máscaras de CPF e telefone enquanto o usuário digita.
- `src/features/cambio/cambio-section.tsx` — `mode: "onChange"`: o resultado e os erros aparecem enquanto o usuário digita.

**Feedback ao usuário (4 níveis):**
1. Erro no campo (`errors.campo.message`), com borda vermelha.
2. Erro geral do formulário (`FormAlert` / `setError("root")`).
3. Erro vindo do servidor mapeado para o campo certo (ex.: CPF já cadastrado → `setError("cpf")`).
4. Toast de sucesso ou erro após cada operação.

**Demonstração:** em `/cambio`, digite `12a` na quantidade e depois `99,999` (erro da RegExp); depois `150,50` (o resultado aparece). No cadastro, mostre um CPF incompleto, um menor de 18 anos e senhas diferentes.

---

## 5. Gerência de estado (2,0)

**O que dizer:** cada tipo de estado tem a ferramenta certa:

| Tipo de estado | Ferramenta | Arquivo |
|---|---|---|
| Local de componente (edição aberta, confirmação, seleção) | `useState` | `profile-card.tsx`, `confirm-button.tsx`, `exchange-history.tsx` |
| Global de autenticação | **Context API** | `src/providers/auth-provider.tsx` (`useAuth`) |
| Global de interface (notificações) | **Zustand** | `src/stores/toast-store.ts` + `components/ui/toaster.tsx` |
| Dados do servidor | **TanStack Query** | `src/hooks/*.ts`, `src/providers/query-provider.tsx` |
| Formulários | React Hook Form | todos os formulários |

**Destaques do TanStack Query:**
- **Cache** por usuário: `queryKey: ["exchange-operations", userId]`, com `staleTime` global de 30 s.
- **Atualização automática:** as cotações são buscadas de novo a cada 60 s (`refetchInterval` em `use-cotacoes.ts`).
- **Atualização otimista:** ao excluir, o item some na hora e volta se der erro (`onMutate`/`onError`/`onSettled`).
- **Sincronização sem nova consulta:** no update, a resposta do banco substitui o item no cache (`setQueryData`).
- **Invalidação em cadeia:** qualquer compra, venda ou empréstimo chama `invalidateWallet` (`hooks/use-wallet.ts`), e os cards de saldo e o extrato se atualizam sozinhos em todas as telas.
- **Limpeza no logout:** o `AuthProvider` chama `queryClient.clear()` no evento `SIGNED_OUT`.

**Por que Zustand para as notificações?** Qualquer componente, hook ou callback dispara um aviso com `toast.success(...)`, sem passar props e sem envolver a árvore em mais um Provider.

**Demonstração:** exclua uma operação (some na hora e aparece o toast). Edite a quantidade (o total muda sem recarregar). Na aba Network do DevTools, mostre que cada ação faz uma única requisição ao Supabase.
