"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SyntheticEvent, useState } from "react";
import { TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { login } from "@/lib/storage";

export function LoginForm() {
	const router = useRouter();
	const [erro, setErro] = useState<string | null>(null);

	function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
		event.preventDefault();

		const dados = new FormData(event.currentTarget);
		const cpf = String(dados.get("cpf") ?? "");
		const senha = String(dados.get("senha") ?? "");

		if (!login(cpf, senha)) {
			setErro("CPF ou senha incorretos.");
			return;
		}

		setErro(null);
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

			<button type="submit" className="btn w-full cursor-pointer font-bold">
				Entrar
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
				Projeto acadêmico: o acesso é uma simulação feita neste navegador e não
				oferece segurança real.
			</p>
		</form>
	);
}
