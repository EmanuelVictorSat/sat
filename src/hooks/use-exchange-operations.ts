"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import type { OperacaoEditInput } from "@/schemas/cambio";
import {
	createExchangeOperation,
	deleteExchangeOperation,
	listExchangeOperations,
	type NewExchangeOperation,
	updateExchangeOperation,
} from "@/services/exchange.service";
import type { ExchangeOperation } from "@/types/models";

export const exchangeOperationsKey = (userId?: string) =>
	["exchange-operations", userId] as const;

// READ (com cache do TanStack Query, separado por usuário)
export function useExchangeOperations() {
	const { user } = useAuth();

	return useQuery({
		queryKey: exchangeOperationsKey(user?.id),
		queryFn: listExchangeOperations,
		enabled: Boolean(user),
	});
}

// CREATE: insere a operação nova no topo da lista em cache.
export function useCreateExchangeOperation() {
	const { user } = useAuth();
	const queryClient = useQueryClient();
	const queryKey = exchangeOperationsKey(user?.id);

	return useMutation({
		mutationFn: (input: NewExchangeOperation) => createExchangeOperation(input),
		onSuccess: (created) => {
			queryClient.setQueryData<ExchangeOperation[]>(queryKey, (old) =>
				old ? [created, ...old] : old,
			);
			queryClient.invalidateQueries({ queryKey });
		},
	});
}

// UPDATE: troca o item no cache pela versão devolvida pelo banco
// (que já vem com o total recalculado).
export function useUpdateExchangeOperation() {
	const { user } = useAuth();
	const queryClient = useQueryClient();
	const queryKey = exchangeOperationsKey(user?.id);

	return useMutation({
		mutationFn: ({ id, input }: { id: string; input: OperacaoEditInput }) =>
			updateExchangeOperation(id, input),
		onSuccess: (updated) => {
			queryClient.setQueryData<ExchangeOperation[]>(queryKey, (old) =>
				old?.map((item) => (item.id === updated.id ? updated : item)),
			);
		},
	});
}

// DELETE com atualização otimista: some da tela na hora e volta se der erro.
export function useDeleteExchangeOperation() {
	const { user } = useAuth();
	const queryClient = useQueryClient();
	const queryKey = exchangeOperationsKey(user?.id);

	return useMutation({
		mutationFn: (id: string) => deleteExchangeOperation(id),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<ExchangeOperation[]>(queryKey);
			queryClient.setQueryData<ExchangeOperation[]>(queryKey, (old) =>
				old?.filter((item) => item.id !== id),
			);
			return { previous };
		},
		onError: (_error, _id, context) => {
			if (context?.previous)
				queryClient.setQueryData(queryKey, context.previous);
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey }),
	});
}
