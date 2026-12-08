export type LoanOption = {
	id: string;
	amount: number;
	installments: number;
	installmentValue: number;
};

// Valores fictícios e ilustrativos, sem validade financeira.
export const loanOptions: readonly LoanOption[] = [
	{ id: "10k", amount: 10000, installments: 12, installmentValue: 950 },
	{ id: "50k", amount: 50000, installments: 24, installmentValue: 2800 },
	{ id: "100k", amount: 100000, installments: 48, installmentValue: 2900 },
];

export function findLoanOption(id: string): LoanOption {
	return loanOptions.find((option) => option.id === id) ?? loanOptions[0];
}
