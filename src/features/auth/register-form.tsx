"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SyntheticEvent, useId, useState } from "react";
import { SelectField, TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { cpfToEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { validateCadastro } from "@/lib/validation";

const legendClass = "mb-4 font-display text-lg font-semibold";

function mensagemDeErro(error: { code?: string; message: string }) {
	if (error.code === "user_already_exists") {
		return "Já existe um cadastro com este CPF.";
	}

	console.error("[cadastro] signUp falhou:", error.code, error.message);

	// O gatilho do banco recusa e-mail repetido ou dados inválidos.
	if (error.message.includes("Database error")) {
		return "Não foi possível realizar o cadastro. Verifique se o e-mail já não está cadastrado.";
	}

	return "Não foi possível realizar o cadastro.";
}

export function RegisterForm() {
	const router = useRouter();
	const termosId = useId();
	const [erro, setErro] = useState<string | null>(null);
	const [enviando, setEnviando] = useState(false);

	async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
		event.preventDefault();

		const form = event.currentTarget;

		setErro(null);

		if (!form.checkValidity()) {
			form.reportValidity();
			return;
		}

		// Mesmas regras do cadastro original (nome, CPF, senha, 18+, renda, termos).
		const resultado = validateCadastro(new FormData(form));

		if (!resultado.ok) {
			setErro(Object.values(resultado.errors)[0]);
			return;
		}

		const { data: dados } = resultado;
		const supabase = createClient();

		setEnviando(true);

		// O perfil (public.profiles) é criado no banco por um gatilho, a partir
		// destes metadados; o banco valida tudo de novo.
		const { error } = await supabase.auth.signUp({
			email: cpfToEmail(dados.cpf),
			password: dados.senha,
			options: {
				data: {
					nome: dados.nome,
					cpf: dados.cpf,
					email: dados.email,
					telefone: dados.telefone,
					nascimento: dados.nascimento,
					renda: dados.renda,
					tipo_renda: dados.tipoRenda,
				},
			},
		});

		if (error) {
			setEnviando(false);
			setErro(mensagemDeErro(error));
			return;
		}

		// Mantém o fluxo original: depois do cadastro o usuário entra manualmente.
		await supabase.auth.signOut();
		alert("Cadastro realizado! Agora você pode entrar.");
		router.push("/login");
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

			<button
				type="submit"
				disabled={enviando}
				className="btn w-full cursor-pointer font-bold disabled:cursor-wait disabled:opacity-60"
			>
				{enviando ? "Criando conta..." : "Criar conta"}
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
				Projeto acadêmico: todas as operações são simuladas e sem valor
				financeiro. Não use dados pessoais verdadeiros.
			</p>
		</form>
	);
}
