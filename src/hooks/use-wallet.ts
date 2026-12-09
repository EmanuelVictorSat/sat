"use client";

import {
	type QueryClient,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
	type ExchangeExecution,
	executeExchange,
	getWallet,
	listTransactions,
} from "@/services/wallet.service";

export const walletKey = (userId?: string) => ["wallet", userId] as const;
export const transactionsKey = (userId?: string) =>
	["transactions", userId] as const;

// Chamado depois de qualquer operação que mexe no dinheiro (câmbio e
// empréstimos): marca saldos e extrato como desatualizados e refaz as consultas.
export function invalidateWallet(queryClient: QueryClient, userId?: string) {
	queryClient.invalidateQueries({ queryKey: walletKey(userId) });
	queryClient.invalidateQueries({ queryKey: transactionsKey(userId) });
}

export function useWallet() {
	const { user } = useAuth();

	return useQuery({
		queryKey: walletKey(user?.id),
		queryFn: getWallet,
		enabled: Boolean(user),
	});
}

export function useTransactions() {
	const { user } = useAuth();

	return useQuery({
		queryKey: transactionsKey(user?.id),
		queryFn: listTransactions,
		enabled: Boolean(user),
	});
}

export function useExecuteExchange() {
	const { user } = useAuth();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ExchangeExecution) => executeExchange(input),
		onSuccess: () => invalidateWallet(queryClient, user?.id),
	});
}
