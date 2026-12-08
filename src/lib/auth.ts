import { onlyDigits } from "./masks";

// O Supabase Auth autentica por e-mail. Para manter o login por CPF, cada conta
// usa o e-mail sintético <cpf>@<domínio>. O e-mail real fica em public.profiles.
export function cpfToEmail(cpf: string) {
	const domain = process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN || "sat.local";
	return `${onlyDigits(cpf)}@${domain}`;
}

// Aceita apenas caminhos internos, para evitar redirecionamento para sites externos.
export function safeNext(value: unknown, fallback = "/dashboard") {
	if (typeof value !== "string") return fallback;
	if (
		!value.startsWith("/") ||
		value.startsWith("//") ||
		value.startsWith("/\\")
	) {
		return fallback;
	}
	return value;
}
