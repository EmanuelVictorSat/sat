# SAT — Exchange Bank

Sistema Web acadêmico para simulação de serviços financeiros, com foco em câmbio de moedas e empréstimos.

O SAT tem como objetivo reunir funcionalidades financeiras básicas em uma única plataforma, aplicando conceitos de Engenharia de Software e desenvolvimento Web.

> **Aviso:** Todas as operações são simuladas e não envolvem movimentação de dinheiro real.

## 1. Ideia, Objetivo Principal & Público-Alvo

O SAT — Exchange Bank é uma aplicação Web que permite simular operações financeiras, como conversão de moedas, consulta de saldos e empréstimos.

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
- Dashboard: `/dashboard`

## 6. Funcionalidades Planejadas (Features)

-  Cadastro e login de clientes.
-  Consulta de cotações por meio da AwesomeAPI.
-  Cálculo de conversão de moedas na tela de câmbio.
-  Simulação de operações entre BRL e USD.
-  Consulta e atualização de saldos simulados.
-  Registro e consulta do histórico de operações.
-  Simulação de empréstimos e cálculo de parcelas.
-  Acompanhamento e pagamento simulado de parcelas.

## 7. Estratégia para Obtenção de Dados Reais (Hipóteses Técnicas)

O sistema utiliza a **AwesomeAPI** para consultar cotações de moedas na funcionalidade de câmbio.

Para a evolução do projeto, estão previstas as seguintes possibilidades:

- Utilização de API externa para obter cotações atualizadas.
- Importação de arquivos CSV para testes e simulações.
- Uso inicial de arquivos JSON para persistência, caso necessário.
- Avaliação do Supabase para armazenamento estruturado de dados.

As operações e os saldos serão fictícios, mesmo quando forem utilizadas cotações reais.

## 8. Tecnologias

- **Next.js (App Router), React e TypeScript (strict):** interface e interatividade.
- **Tailwind CSS 4:** estilos, com a identidade visual (preto, branco, verde-limão e fonte Orbitron) definida em `src/app/globals.css`.
- **Biome:** lint, formatação e organização de imports.
- **Python:** backend planejado.
- **AwesomeAPI:** consulta de cotações.
- **JSON / Supabase:** alternativas de persistência a serem definidas conforme a evolução do projeto.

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

## 10. Estrutura de pastas

```
src/
  app/              rotas do App Router, layout global e globals.css
  components/
    layout/         Header, Footer, NavLink, PageContainer, PageHeader
    ui/             Button, TextField/SelectField, FormAlert, TextLink
  features/
    auth/           formulários de login e cadastro
    cambio/         cotações, simulador e resultado
    loans/          opções e simulação de empréstimo
    dashboard/      conteúdo do dashboard
  lib/              storage (localStorage simulado), formatação e utilitários
  styles/           cambio.css, importado pela rota /cambio
legacy/             páginas HTML/JS originais, apenas como referência
```

---

**Projeto acadêmico de Engenharia de Software.** Todas as operações financeiras são simuladas.