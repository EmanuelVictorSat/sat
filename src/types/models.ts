import type { Moeda, Operacao } from "@/schemas/cambio";
import type { TipoRenda } from "@/schemas/fields";

// Espelham as tabelas de supabase/migrations.
export type Profile = {
	id: string;
	nome: string;
	cpf: string;
	email: string;
	telefone: string;
	nascimento: string;
	renda: number;
	tipo_renda: TipoRenda;
	created_at: string;
};

export type LoanRequest = {
	id: string;
	user_id: string;
	valor: number;
	parcelas: number;
	valor_parcela: number;
	status: string;
	created_at: string;
};

export type ExchangeOperation = {
	id: string;
	user_id: string;
	operacao: Operacao;
	moeda: Moeda;
	quantidade: number;
	cotacao: number;
	taxa_servico: number;
	// calculados pelo banco (colunas geradas)
	taxa_final: number;
	total: number;
	descricao: string | null;
	created_at: string;
	updated_at: string;
};
