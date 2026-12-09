// Erro com mensagem já pronta para o usuário. `field` indica o campo do
// formulário a que o erro se refere (quando houver).
export class ServiceError extends Error {
	readonly field?: "cpf" | "email";

	constructor(message: string, field?: "cpf" | "email") {
		super(message);
		this.name = "ServiceError";
		this.field = field;
	}
}

// Erros levantados pelas funções do banco com RAISE ... USING ERRCODE = 'P0001'
// já vêm com mensagem pronta para o usuário (ex.: saldo insuficiente).
export function dbBusinessMessage(error: { code?: string; message: string }) {
	return error.code === "P0001" ? error.message : null;
}

export const errorMessage = (error: unknown, fallback: string) =>
	error instanceof Error && error.message ? error.message : fallback;
