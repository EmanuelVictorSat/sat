"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SyntheticEvent, useState } from "react";
import { TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { cpfToEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
	const router = useRouter();
	const [erro, setErro] = useState<string | null>(null);
	const [enviando, setEnviando] = useState(false);

	async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
		event.preventDefault();

		const dados = new FormData(event.currentTarget);
		const cpf = String(dados.get("cpf") ?? "");
		const senha = String(dados.get("senha") ?? "");

		setErro(null);
		setEnviando(true);

		const { error } = await createClient().auth.signInWithPassword({
			email: cpfToEmail(cpf),
			password: senha,
		});

		if (error) {
			setEnviando(false);

			if (error.code === "invalid_credentials") {
				setErro("CPF ou senha incorretos.");
			} else {
				console.error("[login] signIn falhou:", error.code, error.message);
				setErro("Não foi possível entrar agora. Tente novamente.");
			}
			return;
		}

		router.push("/dashboard");
	}

	return (
		<form
			onSubmit={handleSubmit}
			noValidate
			className="cartao flex flex-col gap-6"
		>
			<TextField
				label="CPF"
				type="text"
				name="cpf"
				inputMode="numeric"
				autoComplete="username"
				maxLength={14}
				placeholder="000.000.000-00"
				required
			/>

			<TextField
				label="Senha"
				type="password"
				name="senha"
				autoComplete="current-password"
				required
			/>

			<FormAlert message={erro} />

			<button
				type="submit"
				disabled={enviando}
				className="btn w-full cursor-pointer font-bold disabled:cursor-wait disabled:opacity-60"
			>
				{enviando ? "Entrando..." : "Entrar"}
			</button>

			<p className="text-center text-sm text-cinza">
				Ainda não tem conta?{" "}
				<Link
					href="/cadastro"
					className="font-semibold text-limao underline underline-offset-4"
				>
					Abrir conta
				</Link>
			</p>

			<p className="text-center text-xs text-cinza">
				Projeto acadêmico: todas as operações são simuladas e não envolvem
				dinheiro real.
			</p>
		</form>
	);
}
