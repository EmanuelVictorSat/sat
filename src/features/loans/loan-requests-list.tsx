"use client";

import { Card } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextLink } from "@/components/ui/text-link";
import {
	useDeleteLoanRequest,
	useLoanRequests,
} from "@/hooks/use-loan-requests";
import { brl } from "@/lib/format";
import { errorMessage } from "@/services/errors";
import { toast } from "@/stores/toast-store";

// Solicitações do usuário: leitura (READ) e cancelamento (DELETE).
export function LoanRequestsList() {
	const { data: requests, isPending, isError } = useLoanRequests();
	const deleteRequest = useDeleteLoanRequest();

	function handleCancel(id: string) {
		deleteRequest.mutate(id, {
			onSuccess: () => toast.success("Solicitação cancelada."),
			onError: (error) =>
				toast.error(
					errorMessage(error, "Não foi possível cancelar a solicitação."),
				),
		});
	}

	return (
		<Card title="Minhas solicitações de empréstimo">
			{isPending ? (
				<p role="status" className="text-cinza">
					Carregando solicitações...
				</p>
			) : null}

			{isError ? (
				<FormAlert message="Não foi possível carregar suas solicitações." />
			) : null}

			{requests?.length === 0 ? (
				<p className="text-cinza">
					Você ainda não fez nenhuma solicitação.{" "}
					<TextLink href="/emprestimos">Simular um empréstimo</TextLink>
				</p>
			) : null}

			{requests && requests.length > 0 ? (
				<ul className="flex flex-col gap-3">
					{requests.map((request) => (
						<li
							key={request.id}
							className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-linha p-4"
						>
							<div>
								<p className="font-display text-lg font-semibold">
									{brl(request.valor)}
								</p>
								<p className="text-sm text-cinza">
									{request.parcelas} parcelas de {brl(request.valor_parcela)}
								</p>
								<p className="text-xs text-cinza">
									{request.status} ·{" "}
									{new Date(request.created_at).toLocaleDateString("pt-BR")}
								</p>
							</div>

							<ConfirmButton
								label="Cancelar"
								confirmLabel="Confirmar cancelamento?"
								onConfirm={() => handleCancel(request.id)}
							/>
						</li>
					))}
				</ul>
			) : null}
		</Card>
	);
}
