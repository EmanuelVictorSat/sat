// Cotações ao vivo (AwesomeAPI). Se falhar, usa valores de referência.
export const API_URL =
	"https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL";

// Taxa de serviço simulada: 1%
export const SPREAD = 0.01;

export type Moeda = "USD" | "EUR";
export type Operacao = "compra" | "venda";

export type Cotacao = {
	compra: number;
	venda: number;
	variacao: number;
};

export type Cotacoes = Record<Moeda, Cotacao>;

export const MOEDAS: readonly Moeda[] = ["USD", "EUR"];

export const cotacoesReferencia: Cotacoes = {
	USD: { compra: 5.4, venda: 5.38, variacao: 0 },
	EUR: { compra: 6.3, venda: 6.28, variacao: 0 },
};

type ApiItem = {
	ask: string;
	bid: string;
	pctChange: string;
};

type ApiResponse = {
	USDBRL: ApiItem;
	EURBRL: ApiItem;
};

const parseItem = (item: ApiItem): Cotacao => ({
	compra: Number.parseFloat(item.ask),
	venda: Number.parseFloat(item.bid),
	variacao: Number.parseFloat(item.pctChange),
});

export async function buscarCotacoes(signal?: AbortSignal): Promise<Cotacoes> {
	const resp = await fetch(API_URL, { signal });
	if (!resp.ok) throw new Error("Falha na API");

	const dados = (await resp.json()) as ApiResponse;

	return {
		USD: parseItem(dados.USDBRL),
		EUR: parseItem(dados.EURBRL),
	};
}

export type Simulacao = {
	rotulo: string;
	total: number;
	cotacao: number;
	taxaFinal: number;
	taxaServico: number;
};

export function simular(
	cotacao: Cotacao,
	operacao: Operacao,
	quantidade: number,
): Simulacao {
	const base = cotacao[operacao];
	const taxaFinal =
		operacao === "compra" ? base * (1 + SPREAD) : base * (1 - SPREAD);

	return {
		rotulo: operacao === "compra" ? "Você paga" : "Você recebe",
		total: quantidade * taxaFinal,
		cotacao: base,
		taxaFinal,
		taxaServico: Math.abs(quantidade * (taxaFinal - base)),
	};
}
