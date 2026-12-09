import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv } from "./env";

// Rotas que exigem sessão e rotas que só fazem sentido sem sessão.
const PROTECTED_PREFIXES = ["/dashboard", "/perfil"];
const GUEST_ONLY_PREFIXES = ["/login", "/cadastro"];

const matches = (pathname: string, prefixes: string[]) =>
	prefixes.some(
		(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
	);

function redirectKeepingCookies(from: NextResponse, url: URL) {
	const redirect = NextResponse.redirect(url);
	for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
	return redirect;
}

// Renova a sessão (cookies) e aplica a proteção de rotas.
export async function updateSession(request: NextRequest) {
	let response = NextResponse.next({ request });
	const { url, key } = getSupabaseEnv();

	const supabase = createServerClient(url, key, {
		cookies: {
			getAll() {
				return request.cookies.getAll();
			},
			setAll(cookiesToSet) {
				for (const { name, value } of cookiesToSet) {
					request.cookies.set(name, value);
				}
				response = NextResponse.next({ request });
				for (const { name, value, options } of cookiesToSet) {
					response.cookies.set(name, value, options);
				}
			},
		},
	});

	// getUser() valida o token no servidor do Supabase (não confia só no cookie).
	const {
		data: { user },
	} = await supabase.auth.getUser();

	const { pathname } = request.nextUrl;

	if (!user && matches(pathname, PROTECTED_PREFIXES)) {
		const loginUrl = request.nextUrl.clone();
		loginUrl.pathname = "/login";
		loginUrl.search = "";
		loginUrl.searchParams.set("next", pathname);
		return redirectKeepingCookies(response, loginUrl);
	}

	if (user && matches(pathname, GUEST_ONLY_PREFIXES)) {
		const dashboardUrl = request.nextUrl.clone();
		dashboardUrl.pathname = "/dashboard";
		dashboardUrl.search = "";
		return redirectKeepingCookies(response, dashboardUrl);
	}

	return response;
}
