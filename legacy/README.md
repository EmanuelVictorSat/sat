# legacy

Páginas HTML e scripts JavaScript originais do SAT (versão com Vite), mantidos **somente como referência**.

Todas as páginas já foram migradas para `src/app`. Esta pasta não é executada, não entra no build e é ignorada pelo TypeScript e pelo Biome. Pode ser removida depois que o build da nova versão for validado.

Única coisa que não foi portada: as funções de solicitação de empréstimo de `js/storage.js` (`createLoanRequest`, `updateLoanRequest`, `deleteLoanRequest`, `getUserLoanRequests`), porque nenhuma página as utiliza ainda.
