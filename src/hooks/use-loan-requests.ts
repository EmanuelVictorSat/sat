"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { LoanOption } from "@/lib/loans";
import { useAuth } from "@/providers/auth-provider";
import {
	createLoanRequest,
	deleteLoanRequest,
	listLoanRequests,
} from "@/services/loans.service";
import type { LoanRequest } from "@/types/models";
import { invalidateWallet } from "./use-wallet";

export const loanRequestsKey = (userId?: string) =>
	["loan-requests", userId] as const;

export function useLoanRequests() {
	const { user } = useAuth();

	return useQuery({
		queryKey: loanRequestsKey(user?.id),
		queryFn: listLoanRequests,
		enabled: Boolean(user),
	});
}

export function useCreateLoanRequest() {
	const { user } = useAuth();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (option: LoanOption) => createLoanRequest(option),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: loanRequestsKey(user?.id) });
			// o valor do empréstimo entra na carteira
			invalidateWallet(queryClient, user?.id);
		},
	});
}

export function useDeleteLoanRequest() {
	const { user } = useAuth();
	const queryClient = useQueryClient();
	const queryKey = loanRequestsKey(user?.id);

	return useMutation({
		mutationFn: (id: string) => deleteLoanRequest(id),
		// Atualização otimista: o item some da lista na hora e volta se der erro.
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey });
			const previous = queryClient.getQueryData<LoanRequest[]>(queryKey);
			queryClient.setQueryData<LoanRequest[]>(queryKey, (old) =>
				old?.filter((request) => request.id !== id),
			);
			return { previous };
		},
		onError: (_error, _id, context) => {
			if (context?.previous)
				queryClient.setQueryData(queryKey, context.previous);
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey });
			// o cancelamento estorna o valor da carteira
			invalidateWallet(queryClient, user?.id);
		},
	});
}
