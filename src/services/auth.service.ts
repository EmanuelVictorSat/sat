import { cpfToEmail } from "@/lib/auth";
import { parseDecimal } from "@/lib/format";
import { onlyDigits } from "@/lib/masks";
import { createClient } from "@/lib/supabase/client";
import type { CadastroInput, LoginInput } from "@/schemas/auth";
import { ServiceError } from "./errors";

export async function signIn({ cpf, senha }: LoginInput) {
	const supabase = createClient();
	const { error } = await supabase.auth.signInWithPassword({
		email: cpfToEmail(cpf),
		password: senha,
	});

	if (error) {
		if (error.code === "invalid_credentials") {
			throw new ServiceError("CPF ou senha incorretos.");
		}

		console.error("[login] signIn falhou:", error.code, error.message);
		throw new ServiceError("Não foi possível entrar agora. Tente novamente.");
	}
}

export async function signUp(input: CadastroInput) {
	const supabase = createClient();
	const cpf = onlyDigits(input.cpf);

	// O perfil (public.profiles) é criado pelo gatilho handle_new_user a partir
	// dos metadados abaixo; o banco revalida tudo (CHECKs e unicidade).
	const { error } = await supabase.auth.signUp({
		email: cpfToEmail(cpf),
		password: input.senha,
		options: {
			data: {
				nome: input.nome.trim(),
				cpf,
				email: input.email.trim().toLowerCase(),
				telefone: onlyDigits(input.telefone),
				nascimento: input.nascimento,
				renda: parseDecimal(input.renda),
				tipo_renda: input.tipoRenda,
				saldo_inicial: parseDecimal(input.saldoInicial),
			},
		},
	});

	if (error) {
		if (error.code === "user_already_exists") {
			throw new ServiceError("Já existe um cadastro com este CPF.", "cpf");
		}

		console.error("[cadastro] signUp falhou:", error.code, error.message);

		if (error.message.includes("Database error")) {
			throw new ServiceError(
				"Não foi possível realizar o cadastro. Verifique se o e-mail já não está cadastrado.",
			);
		}

		throw new ServiceError("Não foi possível realizar o cadastro.");
	}

	// Após o cadastro o usuário entra manualmente (a sessão criada é descartada).
	await supabase.auth.signOut();
}

export async function signOut() {
	const supabase = createClient();
	await supabase.auth.signOut();
}
