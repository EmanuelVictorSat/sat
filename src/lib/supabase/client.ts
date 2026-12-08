import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

// Cliente do Supabase para componentes de cliente (formulários, TanStack Query).
// Usa só a chave pública: a segurança dos dados vem das políticas RLS.
// O createBrowserClient reaproveita a mesma instância no navegador.
export function createClient() {
	const { url, key } = getSupabaseEnv();
	return createBrowserClient(url, key);
}
