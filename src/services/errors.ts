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

export const errorMessage = (error: unknown, fallback: string) =>
	error instanceof Error && error.message ? error.message : fallback;
