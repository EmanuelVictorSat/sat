"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { useUpdateExchangeOperation } from "@/hooks/use-exchange-operations";
import { type OperacaoEditInput, operacaoEditSchema } from "@/schemas/cambio";
import { errorMessage } from "@/services/errors";
import { toast } from "@/stores/toast-store";
import type { ExchangeOperation } from "@/types/models";

type ExchangeEditFormProps = {
	operation: ExchangeOperation;
	onDone: () => void;
};

// UPDATE de uma operação salva: quantidade e descrição.
export function ExchangeEditForm({ operation, onDone }: ExchangeEditFormProps) {
	const updateOperation = useUpdateExchangeOperation();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isDirty, isSubmitting },
	} = useForm<OperacaoEditInput>({
		resolver: zodResolver(operacaoEditSchema),
		defaultValues: {
			quantidade: String(operation.quantidade).replace(".", ","),
			descricao: operation.descricao ?? "",
		},
	});

	async function onSubmit(values: OperacaoEditInput) {
		try {
			await updateOperation.mutateAsync({ id: operation.id, input: values });
			toast.success("Operação atualizada. O total foi recalculado.");
			onDone();
		} catch (error) {
			setError("root", {
				message: errorMessage(error, "Não foi possível atualizar a operação."),
			});
		}
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="flex w-full flex-col gap-4"
		>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					label={`Quantidade (${operation.moeda})`}
					type="text"
					inputMode="decimal"
					autoComplete="off"
					error={errors.quantidade?.message}
					{...register("quantidade")}
				/>
				<TextField
					label="Descrição"
					type="text"
					maxLength={80}
					error={errors.descricao?.message}
					{...register("descricao")}
				/>
			</div>

			<p className="text-xs text-cinza">
				Operação, moeda e cotação ficam como foram simuladas.
			</p>

			<FormAlert message={errors.root?.message ?? null} />

			<div className="flex flex-wrap gap-3">
				<Button type="submit" disabled={!isDirty || isSubmitting}>
					{isSubmitting ? "Salvando..." : "Salvar"}
				</Button>
				<Button variant="outline" onClick={onDone}>
					Cancelar
				</Button>
			</div>
		</form>
	);
}
