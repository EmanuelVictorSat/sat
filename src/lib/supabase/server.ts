import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

// Cliente do Supabase para Server Components e Server Actions.
// Usa só a chave pública: a segurança dos dados vem das políticas RLS.
export async function createClient() {
	const cookieStore = await cookies();
	const { url, key } = getSupabaseEnv();

	return createServerClient(url, key, {
		cookies: {
			getAll() {
				return cookieStore.getAll();
			},
			setAll(cookiesToSet) {
				try {
					for (const { name, value, options } of cookiesToSet) {
						cookieStore.set(name, value, options);
					}
				} catch {
					// Chamado a partir de um Server Component (cookies somente leitura).
					// O proxy renova a sessão a cada requisição, então é seguro ignorar.
				}
			},
		},
	});
}
