"use client";

import { useQuery } from "@tanstack/react-query";
import { buscarCotacoes } from "./cotacoes";

// Cotações ao vivo (AwesomeAPI) com cache e atualização a cada 1 minuto.
export function useCotacoes() {
	return useQuery({
		queryKey: ["cotacoes"],
		queryFn: ({ signal }) => buscarCotacoes(signal),
		staleTime: 60_000,
		refetchInterval: 60_000,
		retry: 1,
	});
}
