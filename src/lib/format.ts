export const brl = (value: number) =>
	value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const num = (value: number) =>
	value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

// "3500,50" ou "3500.50" -> 3500.5
export const parseDecimal = (value: string) =>
	Number(value.trim().replace(",", "."));

// "1990-05-20" -> "20/05/1990" (sem passar por Date, para evitar fuso horário)
export const formatIsoDate = (value: string) =>
	value.split("-").reverse().join("/");
