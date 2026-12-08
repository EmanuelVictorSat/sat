import { parseDecimal } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { Moeda, Operacao, OperacaoEditInput } from "@/schemas/cambio";
import type { ExchangeOperation } from "@/types/models";
import { ServiceError } from "./errors";

const TABLE = "exchange_operations";

export type NewExchangeOperation = {
	operacao: Operacao;
	moeda: Moeda;
	quantidade: string;
	cotacao: number;
	descricao: string;
};

const cleanDescricao = (value: string) => value.trim() || null;

// READ: a RLS devolve apenas as operações do usuário logado.
export async function listExchangeOperations(): Promise<ExchangeOperation[]> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from(TABLE)
		.select("*")
		.order("created_at", { ascending: false });

	if (error) {
		console.error("[cambio] select falhou:", error.code, error.message);
		throw new ServiceError(
			"Não foi possível carregar seu histórico de câmbio.",
		);
	}

	return data as ExchangeOperation[];
}

// CREATE: taxa final e total são calculados pelo banco (colunas geradas).
export async function createExchangeOperation(
	input: NewExchangeOperation,
): Promise<ExchangeOperation> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from(TABLE)
		.insert({
			operacao: input.operacao,
			moeda: input.moeda,
			quantidade: parseDecimal(input.quantidade),
			cotacao: Number(input.cotacao.toFixed(4)),
			descricao: cleanDescricao(input.descricao),
		})
		.select()
		.single();

	if (error) {
		console.error("[cambio] insert falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível salvar a simulação.");
	}

	return data as ExchangeOperation;
}

// UPDATE: o banco só libera quantidade e descrição; o total é recalculado.
export async function updateExchangeOperation(
	id: string,
	input: OperacaoEditInput,
): Promise<ExchangeOperation> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from(TABLE)
		.update({
			quantidade: parseDecimal(input.quantidade),
			descricao: cleanDescricao(input.descricao),
		})
		.eq("id", id)
		.select()
		.single();

	if (error) {
		console.error("[cambio] update falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível atualizar a operação.");
	}

	return data as ExchangeOperation;
}

// DELETE: remove uma operação do próprio usuário.
export async function deleteExchangeOperation(id: string): Promise<void> {
	const supabase = createClient();
	const { error } = await supabase.from(TABLE).delete().eq("id", id);

	if (error) {
		console.error("[cambio] delete falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível excluir a operação.");
	}
}
