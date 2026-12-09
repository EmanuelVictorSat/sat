"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { SelectField, TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { maskCpf, maskPhone } from "@/lib/masks";
import { type CadastroInput, cadastroSchema } from "@/schemas/auth";
import { TIPO_RENDA_LABELS, TIPOS_RENDA } from "@/schemas/fields";
import { signUp } from "@/services/auth.service";
import { errorMessage, ServiceError } from "@/services/errors";

const legendClass = "mb-4 font-display text-lg font-semibold";

export function RegisterForm() {
	const router = useRouter();
	const termosId = useId();
	const [erro, setErro] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<CadastroInput>({
		resolver: zodResolver(cadastroSchema),
		defaultValues: {
			nome: "",
			cpf: "",
			nascimento: "",
			email: "",
			telefone: "",
			renda: "",
			saldoInicial: "",
			senha: "",
			confirmarSenha: "",
			termos: false,
		},
	});

	async function onSubmit(values: CadastroInput) {
		setErro(null);

		try {
			await signUp(values);
			router.push("/login?cadastro=ok");
		} catch (error) {
			if (error instanceof ServiceError && error.field) {
				setError(error.field, { message: error.message });
				return;
			}

			setErro(errorMessage(error, "Não foi possível realizar o cadastro."));
		}
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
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
						autoComplete="name"
						placeholder="Como está no seu documento"
						error={errors.nome?.message}
						{...register("nome")}
					/>

					<TextField
						label="CPF"
						type="text"
						inputMode="numeric"
						autoComplete="off"
						maxLength={14}
						placeholder="000.000.000-00"
						error={errors.cpf?.message}
						{...register("cpf", {
							onChange: (event) => {
								event.target.value = maskCpf(event.target.value);
							},
						})}
					/>

					<TextField
						label="Data de nascimento"
						type="date"
						autoComplete="bday"
						error={errors.nascimento?.message}
						{...register("nascimento")}
					/>

					<TextField
						label="E-mail"
						type="email"
						autoComplete="email"
						placeholder="voce@exemplo.com"
						error={errors.email?.message}
						{...register("email")}
					/>

					<TextField
						label="Telefone"
						type="tel"
						inputMode="tel"
						autoComplete="tel"
						maxLength={15}
						placeholder="(00) 00000-0000"
						error={errors.telefone?.message}
						{...register("telefone", {
							onChange: (event) => {
								event.target.value = maskPhone(event.target.value);
							},
						})}
					/>
				</div>
			</fieldset>

			<fieldset>
				<legend className={legendClass}>Renda e saldo</legend>
				<div className="grid gap-5 sm:grid-cols-2">
					<TextField
						label="Renda mensal (R$)"
						type="text"
						inputMode="decimal"
						placeholder="Ex.: 3500"
						error={errors.renda?.message}
						{...register("renda")}
					/>

					<SelectField
						label="Tipo de renda"
						defaultValue=""
						error={errors.tipoRenda?.message}
						{...register("tipoRenda")}
					>
						<option value="" disabled>
							Selecione
						</option>
						{TIPOS_RENDA.map((tipo) => (
							<option key={tipo} value={tipo}>
								{TIPO_RENDA_LABELS[tipo]}
							</option>
						))}
					</SelectField>

					<TextField
						fieldClassName="sm:col-span-2"
						label="Saldo inicial da conta (R$)"
						type="text"
						inputMode="decimal"
						placeholder="Ex.: 5000"
						hint="Valor fictício que entra na sua conta em reais. Dólar e euro começam zerados."
						error={errors.saldoInicial?.message}
						{...register("saldoInicial")}
					/>
				</div>
			</fieldset>

			<fieldset>
				<legend className={legendClass}>Acesso</legend>
				<div className="grid gap-5 sm:grid-cols-2">
					<TextField
						label="Senha"
						type="password"
						autoComplete="new-password"
						hint="De 8 a 72 caracteres, com letras e números."
						error={errors.senha?.message}
						{...register("senha")}
					/>

					<TextField
						label="Confirmar senha"
						type="password"
						autoComplete="new-password"
						error={errors.confirmarSenha?.message}
						{...register("confirmarSenha")}
					/>
				</div>
			</fieldset>

			<div>
				<div className="flex items-start gap-3 text-sm text-cinza">
					<input
						type="checkbox"
						id={termosId}
						className="mt-1 h-5 w-5 shrink-0 accent-limao"
						aria-invalid={errors.termos ? true : undefined}
						{...register("termos")}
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
				{errors.termos ? (
					<p className="campo-erro mt-2">{errors.termos.message}</p>
				) : null}
			</div>

			<FormAlert message={erro} />

			<button
				type="submit"
				disabled={isSubmitting}
				className="btn w-full cursor-pointer font-bold disabled:cursor-not-allowed disabled:opacity-60"
			>
				{isSubmitting ? "Criando conta..." : "Criar conta"}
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
				Projeto acadêmico. Não use CPF nem senhas verdadeiros.
			</p>
		</form>
	);
}
