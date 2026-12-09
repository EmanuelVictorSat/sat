import { parseDecimal } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { Moeda, Operacao } from "@/schemas/cambio";
import type { Transaction, Wallet } from "@/types/models";
import { dbBusinessMessage, ServiceError } from "./errors";

// READ: carteira do usuário logado (a RLS só devolve a própria).
export async function getWallet(): Promise<Wallet> {
	const supabase = createClient();
	const { data, error } = await supabase.from("wallets").select("*").single();

	if (error) {
		console.error("[wallet] select falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível carregar seus saldos.");
	}

	return data as Wallet;
}

// READ: extrato (saldo inicial, empréstimos, compras e vendas).
export async function listTransactions(): Promise<Transaction[]> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from("transactions")
		.select("*")
		.order("created_at", { ascending: false });

	if (error) {
		console.error("[wallet] extrato falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível carregar seu histórico.");
	}

	return data as Transaction[];
}

export type ExchangeExecution = {
	operacao: Operacao;
	moeda: Moeda;
	quantidade: string;
	cotacao: number;
};

// Executa compra/venda: a função do banco confere o saldo, atualiza a
// carteira e registra no extrato numa única transação.
export async function executeExchange(
	input: ExchangeExecution,
): Promise<Transaction> {
	const supabase = createClient();
	const { data, error } = await supabase.rpc("realizar_cambio", {
		p_operacao: input.operacao,
		p_moeda: input.moeda,
		p_quantidade: parseDecimal(input.quantidade),
		p_cotacao: Number(input.cotacao.toFixed(4)),
	});

	if (error) {
		console.error("[wallet] câmbio falhou:", error.code, error.message);
		throw new ServiceError(
			dbBusinessMessage(error) ?? "Não foi possível realizar a operação.",
		);
	}

	return data as Transaction;
}
