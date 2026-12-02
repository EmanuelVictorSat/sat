"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SyntheticEvent, useId, useState } from "react";
import { SelectField, TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { createUser, findUserByCpf } from "@/lib/storage";

const legendClass = "mb-4 font-display text-lg font-semibold";

export function RegisterForm() {
	const router = useRouter();
	const termosId = useId();
	const [erro, setErro] = useState<string | null>(null);

	function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
		event.preventDefault();

		const form = event.currentTarget;
		const dados = new FormData(form);
		const campo = (nome: string) => String(dados.get(nome) ?? "");

		setErro(null);

		const cpf = campo("cpf").replace(/\D/g, "");
		const nome = campo("nome").trim();
		const email = campo("email").trim();
		const senha = campo("senha");
		const confirmarSenha = campo("confirmarSenha");
		const nascimento = campo("nascimento");
		const renda = Number(campo("renda"));

		if (!form.checkValidity()) {
			form.reportValidity();
			return;
		}

		if (nome.length < 3) {
			setErro("Informe seu nome completo.");
			return;
		}

		if (cpf.length !== 11) {
			setErro("Informe um CPF com 11 dígitos.");
			return;
		}

		if (findUserByCpf(cpf)) {
			setErro("Já existe um cadastro com este CPF.");
			return;
		}

		if (senha.length < 8 || !/[a-zA-Z]/.test(senha) || !/\d/.test(senha)) {
			setErro(
				"A senha deve ter pelo menos 8 caracteres, incluindo letras e números.",
			);
			return;
		}

		if (senha !== confirmarSenha) {
			setErro("As senhas não coincidem.");
			return;
		}

		const dataNascimento = new Date(`${nascimento}T00:00:00`);
		const hoje = new Date();
		let idade = hoje.getFullYear() - dataNascimento.getFullYear();

		const aindaNaoFezAniversario =
			hoje.getMonth() < dataNascimento.getMonth() ||
			(hoje.getMonth() === dataNascimento.getMonth() &&
				hoje.getDate() < dataNascimento.getDate());

		if (aindaNaoFezAniversario) idade--;

		if (!nascimento || idade < 18 || dataNascimento > hoje) {
			setErro("É necessário ter 18 anos ou mais para abrir uma conta.");
			return;
		}

		if (!Number.isFinite(renda) || renda < 0) {
			setErro("Informe uma renda mensal válida.");
			return;
		}

		if (dados.get("termos") !== "on") {
			setErro("Você precisa aceitar os termos de uso.");
			return;
		}

		try {
			createUser({
				nome,
				cpf,
				nascimento,
				email,
				telefone: campo("telefone").trim(),
				renda,
				tipoRenda: campo("tipoRenda"),
				password: senha,
			});

			alert("Cadastro realizado! Agora você pode entrar.");
			router.push("/login");
		} catch (error) {
			setErro(
				error instanceof Error && error.message
					? error.message
					: "Não foi possível realizar o cadastro.",
			);
		}
	}

	return (
		<form
			onSubmit={handleSubmit}
			noValidate
			className="cartao flex flex-col gap-8"
		>
			<fieldset>
				<legend className={legendClass}>Dados pessoais</legend>
				<div className="grid gap-5 sm:grid-cols-2">
					<TextField
						fieldClassName="sm:col-span-2"
						label="Nome completo"
						type="text"
						name="nome"
						autoComplete="name"
						placeholder="Como está no seu documento"
						required
					/>

					<TextField
						label="CPF"
						type="text"
						name="cpf"
						inputMode="numeric"
						autoComplete="off"
						maxLength={14}
						placeholder="000.000.000-00"
						required
					/>

					<TextField
						label="Data de nascimento"
						type="date"
						name="nascimento"
						autoComplete="bday"
						required
					/>

					<TextField
						label="E-mail"
						type="email"
						name="email"
						autoComplete="email"
						placeholder="voce@exemplo.com"
						required
					/>

					<TextField
						label="Telefone"
						type="tel"
						name="telefone"
						inputMode="tel"
						autoComplete="tel"
						maxLength={15}
						placeholder="(00) 00000-0000"
						required
					/>
				</div>
			</fieldset>

			<fieldset>
				<legend className={legendClass}>Renda</legend>
				<div className="grid gap-5 sm:grid-cols-2">
					<TextField
						label="Renda mensal (R$)"
						type="number"
						name="renda"
						min={0}
						step={0.01}
						inputMode="decimal"
						placeholder="Ex.: 3500"
						required
					/>

					<SelectField
						label="Tipo de renda"
						name="tipoRenda"
						defaultValue=""
						required
					>
						<option value="" disabled>
							Selecione
						</option>
						<option value="clt">Fixa (CLT)</option>
						<option value="servidor">Fixa (servidor público)</option>
						<option value="aposentado">Aposentadoria ou pensão</option>
						<option value="autonomo">Autônomo ou variável</option>
						<option value="outros">Outros</option>
					</SelectField>
				</div>
			</fieldset>

			<fieldset>
				<legend className={legendClass}>Acesso</legend>
				<div className="grid gap-5 sm:grid-cols-2">
					<TextField
						label="Senha"
						type="password"
						name="senha"
						autoComplete="new-password"
						minLength={8}
						hint="Mínimo de 8 caracteres, com letras e números."
						required
					/>

					<TextField
						label="Confirmar senha"
						type="password"
						name="confirmarSenha"
						autoComplete="new-password"
						required
					/>
				</div>
			</fieldset>

			<div className="flex items-start gap-3 text-sm text-cinza">
				<input
					type="checkbox"
					id={termosId}
					name="termos"
					className="mt-1 h-5 w-5 shrink-0 accent-limao"
					required
				/>
				<label htmlFor={termosId}>
					Li e aceito os{" "}
					<Link
						href="#"
						className="text-branco underline decoration-limao decoration-2 underline-offset-4"
					>
						termos de uso
					</Link>
					.
				</label>
			</div>

			<FormAlert message={erro} />

			<button type="submit" className="btn w-full cursor-pointer font-bold">
				Criar conta
			</button>

			<p className="text-center text-sm text-cinza">
				Já tem conta?{" "}
				<Link
					href="/login"
					className="font-semibold text-limao underline underline-offset-4"
				>
					Entrar
				</Link>
			</p>

			<p className="text-center text-xs text-cinza">
				Projeto acadêmico: os dados ficam salvos só neste navegador e a senha
				não tem proteção real. Não use dados nem senhas verdadeiros.
			</p>
		</form>
	);
}
