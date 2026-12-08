"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

// Um QueryClient por navegador: guarda o cache das consultas ao servidor.
export function QueryProvider({ children }: { children: ReactNode }) {
	const [client] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: { staleTime: 30_000, refetchOnWindowFocus: false },
				},
			}),
	);

	return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
