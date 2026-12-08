import { cx } from "@/lib/cx";
import { brl, num } from "@/lib/format";
import type { Cotacao } from "./cotacoes";

type QuoteCardProps = {
	titulo: string;
	cotacao: Cotacao;
};

export function QuoteCard({ titulo, cotacao }: QuoteCardProps) {
	const { compra, variacao } = cotacao;
	const sinal = variacao > 0 ? "▲" : variacao < 0 ? "▼" : "";

	return (
		<article className="cotacao">
			<span className="cotacao-moeda">{titulo}</span>
			<strong className="cotacao-valor">{brl(compra)}</strong>
			<span
				className={cx(
					"cotacao-var",
					variacao > 0 && "sobe",
					variacao < 0 && "desce",
				)}
			>
				{variacao ? `${sinal} ${num(Math.abs(variacao))}% hoje` : ""}
			</span>
		</article>
	);
}
