export const brl = (value: number) =>
	value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const num = (value: number) =>
	value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
