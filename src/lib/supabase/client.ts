import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

// Cliente do Supabase para componentes de cliente ("use client").
// Usa só a chave pública: a segurança dos dados vem das políticas RLS.
export function createClient() {
	const { url, key } = getSupabaseEnv();
	return createBrowserClient(url, key);
}
