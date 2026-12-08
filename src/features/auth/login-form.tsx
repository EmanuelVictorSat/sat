"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { safeNext } from "@/lib/auth";
import { maskCpf } from "@/lib/masks";
import { type LoginInput, loginSchema } from "@/schemas/auth";
import { signIn } from "@/services/auth.service";
import { errorMessage } from "@/services/errors";

export function LoginForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const cadastroOk = searchParams.get("cadastro") === "ok";
	const [erro, setErro] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginInput>({
		resolver: zodResolver(loginSchema),
		defaultValues: { cpf: "", senha: "" },
	});

	async function onSubmit(values: LoginInput) {
		setErro(null);

		try {
			await signIn(values);
			router.replace(safeNext(searchParams.get("next")));
			router.refresh();
		} catch (error) {
			setErro(errorMessage(error, "Não foi possível entrar agora."));
		}
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="cartao flex flex-col gap-6"
		>
			<FormAlert
				variant="sucesso"
				message={
					cadastroOk ? "Cadastro realizado! Agora você pode entrar." : null
				}
			/>

			<TextField
				label="CPF"
				type="text"
				inputMode="numeric"
				autoComplete="username"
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
				label="Senha"
				type="password"
				autoComplete="current-password"
				error={errors.senha?.message}
				{...register("senha")}
			/>

			<FormAlert message={erro} />

			<button
				type="submit"
				disabled={isSubmitting}
				className="btn w-full cursor-pointer font-bold disabled:cursor-not-allowed disabled:opacity-60"
			>
				{isSubmitting ? "Entrando..." : "Entrar"}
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
				Projeto acadêmico. Não use CPF nem senhas verdadeiros.
			</p>
		</form>
	);
}
