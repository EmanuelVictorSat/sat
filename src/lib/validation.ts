// Validações de formulário (mesmas regras do legacy/js/cadastro.js).
// Código puro: roda no servidor e pode ser reutilizado no cliente.

export const TIPOS_RENDA = [
	"clt",
	"servidor",
	"aposentado",
	"autonomo",
	"outros",
] as const;
export type TipoRenda = (typeof TIPOS_RENDA)[number];

export const normalizeCpf = (value: unknown) =>
	String(value ?? "").replace(/\D/g, "");

export const normalizePhone = normalizeCpf;

const text = (formData: FormData, name: string) =>
	String(formData.get(name) ?? "");

export function isValidPassword(password: string) {
	return (
		password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password)
	);
}

function parseIsoDate(value: string) {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) return null;

	const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
	const date = new Date(year, month - 1, day);
	const isReal =
		date.getFullYear() === year &&
		date.getMonth() === month - 1 &&
		date.getDate() === day;

	return isReal ? { year, month, day, date } : null;
}

// Idade completa em anos; negativa se a data estiver no futuro.
export function calculateAge(birth: { year: number; month: number; day: number }, today = new Date()) {
	let age = today.getFullYear() - birth.year;
	const beforeBirthday =
		today.getMonth() + 1 < birth.month ||
		(today.getMonth() + 1 === birth.month && today.getDate() < birth.day);
	if (beforeBirthday) age--;
	return age;
}

export type CadastroData = {
	nome: string;
	cpf: string;
	nascimento: string;
	email: string;
	telefone: string;
	renda: number;
	tipoRenda: TipoRenda;
	senha: string;
};

export type CadastroResult =
	| { ok: true; data: CadastroData }
	| { ok: false; errors: Record<string, string> };

export function validateCadastro(formData: FormData): CadastroResult {
	const nome = text(formData, "nome").trim();
	const cpf = normalizeCpf(text(formData, "cpf"));
	const nascimento = text(formData, "nascimento");
	const email = text(formData, "email").trim().toLowerCase();
	const telefone = normalizePhone(text(formData, "telefone"));
	const rendaRaw = text(formData, "renda").trim();
	const tipoRenda = text(formData, "tipoRenda");
	const senha = text(formData, "senha");
	const confirmarSenha = text(formData, "confirmarSenha");
	const termos = formData.get("termos") === "on";

	const errors: Record<string, string> = {};

	if (nome.length < 3) errors.nome = "Informe seu nome completo.";

	if (cpf.length !== 11) errors.cpf = "Informe um CPF com 11 dígitos.";

	const birth = parseIsoDate(nascimento);
	if (!birth) {
		errors.nascimento = "Informe sua data de nascimento.";
	} else if (calculateAge(birth) < 18) {
		errors.nascimento = "É necessário ter 18 anos ou mais para abrir uma conta.";
	}

	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
		errors.email = "Informe um e-mail válido.";
	}

	if (telefone.length < 10 || telefone.length > 11) {
		errors.telefone = "Informe um telefone com DDD.";
	}

	const renda = rendaRaw === "" ? Number.NaN : Number(rendaRaw);
	if (!Number.isFinite(renda) || renda < 0 || renda > 999_999_999) {
		errors.renda = "Informe uma renda mensal válida.";
	}

	if (!(TIPOS_RENDA as readonly string[]).includes(tipoRenda)) {
		errors.tipoRenda = "Selecione o tipo de renda.";
	}

	if (!isValidPassword(senha)) {
		errors.senha =
			"A senha deve ter pelo menos 8 caracteres, incluindo letras e números.";
	} else if (senha.length > 72) {
		errors.senha = "A senha pode ter no máximo 72 caracteres.";
	}

	if (!errors.senha && senha !== confirmarSenha) {
		errors.confirmarSenha = "As senhas não coincidem.";
	}

	if (!termos) errors.termos = "Você precisa aceitar os termos de uso.";

	if (Object.keys(errors).length > 0) return { ok: false, errors };

	return {
		ok: true,
		data: {
			nome,
			cpf,
			nascimento,
			email,
			telefone,
			renda,
			tipoRenda: tipoRenda as TipoRenda,
			senha,
		},
	};
}
