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

// Valor em qualquer moeda no padrão brasileiro: "US$ 50,00", "€ 10,00", "R$ 1,00"
export const money = (value: number, currency: "BRL" | "USD" | "EUR") =>
	value.toLocaleString("pt-BR", { style: "currency", currency });

// "2026-12-08T22:10:00Z" -> "08/12/2026 19:10"
export const formatDateTime = (value: string) =>
	new Date(value).toLocaleString("pt-BR", {
		dateStyle: "short",
		timeStyle: "short",
	});
