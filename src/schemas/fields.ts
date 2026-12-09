import { z } from "zod";
import { calculateAge, parseIsoDate } from "@/lib/date";

export const TIPOS_RENDA = [
	"clt",
	"servidor",
	"aposentado",
	"autonomo",
	"outros",
] as const;

export type TipoRenda = (typeof TIPOS_RENDA)[number];

export const TIPO_RENDA_LABELS: Record<TipoRenda, string> = {
	clt: "Fixa (CLT)",
	servidor: "Fixa (servidor público)",
	aposentado: "Aposentadoria ou pensão",
	autonomo: "Autônomo ou variável",
	outros: "Outros",
};

// Expressões regulares usadas na validação dos formulários.
export const REGEX = {
	nome: /^[\p{L}][\p{L}\s'.-]*$/u,
	cpf: /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/,
	telefone: /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/,
	email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
	senha: /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/,
	renda: /^\d{1,9}([.,]\d{1,2})?$/,
	dataIso: /^\d{4}-\d{2}-\d{2}$/,
	// Quantidade de moeda estrangeira: até 7 dígitos e 2 casas decimais (vírgula ou ponto)
	quantidade: /^\d{1,7}([.,]\d{1,2})?$/,
	// Descrição livre: letras, números, espaço e pontuação simples
	descricao: /^[\p{L}\p{N}\s.,;:!?'"()/-]*$/u,
} as const;

export const nomeField = z
	.string()
	.trim()
	.min(3, "Informe seu nome completo.")
	.regex(REGEX.nome, "O nome deve conter apenas letras.");

export const cpfField = z
	.string()
	.trim()
	.regex(REGEX.cpf, "Informe um CPF com 11 dígitos.");

export const telefoneField = z
	.string()
	.trim()
	.regex(REGEX.telefone, "Informe um telefone com DDD.");

export const emailField = z
	.string()
	.trim()
	.max(254, "O e-mail é muito longo.")
	.regex(REGEX.email, "Informe um e-mail válido.");

export const rendaField = z
	.string()
	.trim()
	.regex(
		REGEX.renda,
		"Informe uma renda mensal válida (ex.: 3500 ou 3500,50).",
	);

export const saldoInicialField = z
	.string()
	.trim()
	.regex(REGEX.renda, "Informe um valor válido (ex.: 1000 ou 1000,50).")
	.refine((value) => Number(value.replace(",", ".")) <= 1_000_000, {
		message: "O saldo inicial pode ser de no máximo R$ 1.000.000.",
	});

export const tipoRendaField = z.enum(TIPOS_RENDA, {
	error: "Selecione o tipo de renda.",
});

export const senhaField = z
	.string()
	.regex(
		REGEX.senha,
		"A senha deve ter de 8 a 72 caracteres, incluindo letras e números.",
	);

export const nascimentoField = z
	.string()
	.regex(REGEX.dataIso, "Informe sua data de nascimento.")
	.refine((value) => parseIsoDate(value) !== null, "Informe uma data válida.")
	.refine((value) => {
		const birth = parseIsoDate(value);
		return birth ? calculateAge(birth) >= 18 : true;
	}, "É necessário ter 18 anos ou mais para abrir uma conta.");

export const quantidadeField = z
	.string()
	.trim()
	.min(1, "Informe a quantidade.")
	.regex(
		REGEX.quantidade,
		"Use apenas números, com até 2 casas decimais (ex.: 100 ou 99,90).",
	)
	.refine((value) => Number(value.replace(",", ".")) > 0, {
		message: "A quantidade deve ser maior que zero.",
	})
	.refine((value) => Number(value.replace(",", ".")) <= 1_000_000, {
		message: "O limite por operação é de 1.000.000.",
	});

export const descricaoField = z
	.string()
	.trim()
	.max(80, "A descrição pode ter no máximo 80 caracteres.")
	.regex(REGEX.descricao, "A descrição contém caracteres não permitidos.");
