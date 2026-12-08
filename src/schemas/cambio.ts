import { z } from "zod";
import { descricaoField, quantidadeField } from "./fields";

export const MOEDAS = ["USD", "EUR"] as const;
export const OPERACOES = ["compra", "venda"] as const;

export type Moeda = (typeof MOEDAS)[number];
export type Operacao = (typeof OPERACOES)[number];

export const MOEDA_LABELS: Record<Moeda, string> = {
	USD: "USD - Dólar americano",
	EUR: "EUR - Euro",
};

export const OPERACAO_LABELS: Record<Operacao, string> = {
	compra: "Compra",
	venda: "Venda",
};

// Simulador da página /cambio (React Hook Form + Zod).
export const simuladorSchema = z.object({
	operacao: z.enum(OPERACOES, { error: "Escolha comprar ou vender." }),
	moeda: z.enum(MOEDAS, { error: "Selecione uma moeda." }),
	quantidade: quantidadeField,
	descricao: descricaoField,
});

export type SimuladorInput = z.infer<typeof simuladorSchema>;

// Edição de uma operação salva (o banco só libera UPDATE nestas colunas).
export const operacaoEditSchema = z.object({
	quantidade: quantidadeField,
	descricao: descricaoField,
});

export type OperacaoEditInput = z.infer<typeof operacaoEditSchema>;
