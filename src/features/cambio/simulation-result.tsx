import { brl, num } from "@/lib/format";
import { type Moeda, type Simulacao, SPREAD } from "./cotacoes";

type SimulationResultProps = {
	quantidade: string;
	moeda: Moeda;
	simulacao: Simulacao | null;
};

export function SimulationResult({
	quantidade,
	moeda,
	simulacao,
}: SimulationResultProps) {
	if (quantidade === "") {
		return (
			<div className="resultado" aria-live="polite">
				<p className="resultado-vazio">
					Informe a quantidade para ver o resultado.
				</p>
			</div>
		);
	}

	if (!simulacao) {
		return (
			<div className="resultado erro" aria-live="polite">
				<p>Digite uma quantidade maior que zero.</p>
			</div>
		);
	}

	return (
		<div className="resultado" aria-live="polite">
			<p className="resultado-rotulo">{simulacao.rotulo}</p>
			<p className="resultado-total">{brl(simulacao.total)}</p>
			<dl>
				<dt>Quantidade</dt>
				<dd>
					{num(Number.parseFloat(quantidade))} {moeda}
				</dd>
				<dt>Cotação</dt>
				<dd>{brl(simulacao.cotacao)}</dd>
				<dt>Taxa de serviço ({SPREAD * 100}%)</dt>
				<dd>{brl(simulacao.taxaServico)}</dd>
				<dt>Cotação final</dt>
				<dd>{brl(simulacao.taxaFinal)}</dd>
			</dl>
			<p className="aviso">
				Simulação sem valor contratual. Valores sujeitos a alteração.
			</p>
		</div>
	);
}
