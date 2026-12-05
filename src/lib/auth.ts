import { normalizeCpf } from "./validation";

// O Supabase Auth autentica por e-mail. Para manter o login por CPF, cada conta
// usa o e-mail sintético <cpf>@<domínio>. O e-mail real fica em public.profiles.
export function cpfToEmail(cpf: string) {
	const domain = process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN || "sat.local";
	return `${normalizeCpf(cpf)}@${domain}`;
}
