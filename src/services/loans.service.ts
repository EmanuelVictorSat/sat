import type { LoanOption } from "@/lib/loans";
import { createClient } from "@/lib/supabase/client";
import type { LoanRequest } from "@/types/models";
import { dbBusinessMessage, ServiceError } from "./errors";

// READ: a RLS devolve apenas os pedidos do usuário logado.
export async function listLoanRequests(): Promise<LoanRequest[]> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from("loan_requests")
		.select("*")
		.order("created_at", { ascending: false });

	if (error) {
		console.error("[loans] select falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível carregar suas solicitações.");
	}

	return data as LoanRequest[];
}

// CREATE: user_id é preenchido pelo banco (default auth.uid()).
export async function createLoanRequest(
	option: LoanOption,
): Promise<LoanRequest> {
	const supabase = createClient();
	const { data, error } = await supabase
		.from("loan_requests")
		.insert({
			valor: option.amount,
			parcelas: option.installments,
			valor_parcela: option.installmentValue,
		})
		.select()
		.single();

	if (error) {
		console.error("[loans] insert falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível registrar a solicitação.");
	}

	return data as LoanRequest;
}

// DELETE: cancela (apaga) um pedido do próprio usuário.
export async function deleteLoanRequest(id: string): Promise<void> {
	const supabase = createClient();
	const { error } = await supabase.from("loan_requests").delete().eq("id", id);

	if (error) {
		console.error("[loans] delete falhou:", error.code, error.message);
		throw new ServiceError(
			dbBusinessMessage(error) ?? "Não foi possível cancelar a solicitação.",
		);
	}
}
