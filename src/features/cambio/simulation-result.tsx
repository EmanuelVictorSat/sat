import { brl, num } from "@/lib/format";
import { type Moeda, type Simulacao, SPREAD } from "./cotacoes";

type SimulationResultProps = {
	// quantidade já validada (null se inválida)
	quantidade: number | null;
	// true enquanto o campo está vazio
	vazio: boolean;
	moeda: Moeda;
	simulacao: Simulacao | null;
};

export function SimulationResult({
	quantidade,
	vazio,
	moeda,
	simulacao,
}: SimulationResultProps) {
	if (vazio) {
		return (
			<div className="resultado" aria-live="polite">
				<p className="resultado-vazio">
					Informe a quantidade para ver o resultado.
				</p>
			</div>
		);
	}

	if (!simulacao || quantidade === null) {
		return (
			<div className="resultado erro" aria-live="polite">
				<p>Corrija a quantidade para ver o resultado.</p>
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
					{num(quantidade)} {moeda}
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
