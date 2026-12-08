"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextLink } from "@/components/ui/text-link";
import {
	useDeleteExchangeOperation,
	useExchangeOperations,
} from "@/hooks/use-exchange-operations";
import { brl, num } from "@/lib/format";
import { OPERACAO_LABELS } from "@/schemas/cambio";
import { errorMessage } from "@/services/errors";
import { toast } from "@/stores/toast-store";
import type { ExchangeOperation } from "@/types/models";
import { ExchangeEditForm } from "./exchange-edit-form";

// Histórico de câmbio: READ, UPDATE (edição inline) e DELETE.
// O CREATE acontece no simulador da página /cambio.
export function ExchangeHistory() {
	const { data: operations, isPending, isError } = useExchangeOperations();
	const deleteOperation = useDeleteExchangeOperation();
	const [editingId, setEditingId] = useState<string | null>(null);

	// Fica no componente pai: com a exclusão otimista a linha some da tela
	// antes da resposta do servidor, e o aviso precisa continuar funcionando.
	function handleDelete(id: string) {
		deleteOperation.mutate(id, {
			onSuccess: () => toast.success("Operação excluída do histórico."),
			onError: (error) =>
				toast.error(errorMessage(error, "Não foi possível excluir.")),
		});
	}

	return (
		<Card
			title="Histórico de câmbio"
			actions={<TextLink href="/cambio">Nova simulação</TextLink>}
		>
			{isPending ? (
				<p role="status" className="text-cinza">
					Carregando histórico...
				</p>
			) : null}

			{isError ? (
				<FormAlert message="Não foi possível carregar seu histórico de câmbio." />
			) : null}

			{operations?.length === 0 ? (
				<p className="text-cinza">
					Nenhuma simulação salva ainda.{" "}
					<TextLink href="/cambio">Simular câmbio</TextLink>
				</p>
			) : null}

			{operations && operations.length > 0 ? (
				<ul className="flex flex-col gap-3">
					{operations.map((operation) => (
						<li
							key={operation.id}
							className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-linha p-4"
						>
							{editingId === operation.id ? (
								<ExchangeEditForm
									operation={operation}
									onDone={() => setEditingId(null)}
								/>
							) : (
								<OperationRow
									operation={operation}
									onEdit={() => setEditingId(operation.id)}
									onDelete={() => handleDelete(operation.id)}
								/>
							)}
						</li>
					))}
				</ul>
			) : null}
		</Card>
	);
}

type OperationRowProps = {
	operation: ExchangeOperation;
	onEdit: () => void;
	onDelete: () => void;
};

function OperationRow({ operation, onEdit, onDelete }: OperationRowProps) {
	return (
		<>
			<div className="min-w-0">
				<p className="text-xs uppercase tracking-wider text-cinza">
					{OPERACAO_LABELS[operation.operacao]} de {operation.moeda}
				</p>
				<p className="font-display text-lg font-semibold">
					{num(operation.quantidade)} {operation.moeda} ={" "}
					<span className="text-limao">{brl(operation.total)}</span>
				</p>
				<p className="text-sm text-cinza">
					Cotação final {brl(operation.taxa_final)} ·{" "}
					{new Date(operation.created_at).toLocaleDateString("pt-BR")}
				</p>
				{operation.descricao ? (
					<p className="mt-1 break-words text-sm">{operation.descricao}</p>
				) : null}
			</div>

			<div className="flex flex-wrap gap-2">
				<Button variant="outline" onClick={onEdit}>
					Editar
				</Button>
				<ConfirmButton label="Excluir" onConfirm={onDelete} />
			</div>
		</>
	);
}
