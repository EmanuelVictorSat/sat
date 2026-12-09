import { z } from "zod";
import {
	cpfField,
	emailField,
	nascimentoField,
	nomeField,
	rendaField,
	saldoInicialField,
	senhaField,
	telefoneField,
	tipoRendaField,
} from "./fields";

export const loginSchema = z.object({
	cpf: cpfField,
	senha: z.string().min(1, "Informe sua senha."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const cadastroSchema = z
	.object({
		nome: nomeField,
		cpf: cpfField,
		nascimento: nascimentoField,
		email: emailField,
		telefone: telefoneField,
		renda: rendaField,
		tipoRenda: tipoRendaField,
		saldoInicial: saldoInicialField,
		senha: senhaField,
		confirmarSenha: z.string().min(1, "Confirme sua senha."),
		termos: z.boolean().refine((value) => value === true, {
			message: "Você precisa aceitar os termos de uso.",
		}),
	})
	.refine((data) => data.senha === data.confirmarSenha, {
		message: "As senhas não coincidem.",
		path: ["confirmarSenha"],
	});

export type CadastroInput = z.infer<typeof cadastroSchema>;
