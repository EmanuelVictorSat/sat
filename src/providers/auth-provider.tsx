"use client";

import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";
import { createClient } from "@/lib/supabase/client";

type AuthState = {
	user: User | null;
	// true até o Supabase informar se existe sessão
	loading: boolean;
};

const AuthContext = createContext<AuthState | null>(null);

// Estado global de autenticação (Context API). Acompanha login e logout do
// Supabase e limpa o cache do TanStack Query quando a sessão termina.
export function AuthProvider({ children }: { children: ReactNode }) {
	const queryClient = useQueryClient();
	const [state, setState] = useState<AuthState>({ user: null, loading: true });

	useEffect(() => {
		const supabase = createClient();
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((event, session) => {
			setState({ user: session?.user ?? null, loading: false });
			if (event === "SIGNED_OUT") queryClient.clear();
		});

		return () => subscription.unsubscribe();
	}, [queryClient]);

	return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
	}
	return context;
}
