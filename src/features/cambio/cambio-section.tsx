"use client";

import {
	type ChangeEvent,
	type SyntheticEvent,
	useEffect,
	useState,
} from "react";
import { SelectField, TextField } from "@/components/ui/field";
import { cx } from "@/lib/cx";
import {
	buscarCotacoes,
	type Cotacoes,
	cotacoesReferencia,
	type Moeda,
	type Operacao,
	simular,
} from "./cotacoes";
import { QuoteCard } from "./quote-card";
import { SimulationResult } from "./simulation-result";

const STATUS_CARREGANDO = "Carregando cotações...";
const STATUS_OK = "Cotações atualizadas agora.";
const STATUS_ERRO =
	"Não foi possível buscar a cotação ao vivo. Usando valores de referência.";

const operacoes: ReadonlyArray<{ valor: Operacao; rotulo: string }> = [
	{ valor: "compra", rotulo: "Comprar" },
	{ valor: "venda", rotulo: "Vender" },
];

const isMoeda = (valor: string): valor is Moeda =>
	valor === "USD" || valor === "EUR";

export function CambioSection() {
	const [cotacoes, setCotacoes] = useState<Cotacoes>(cotacoesReferencia);
	const [status, setStatus] = useState(STATUS_CARREGANDO);
	const [operacao, setOperacao] = useState<Operacao>("compra");
	const [moeda, setMoeda] = useState<Moeda>("USD");
	const [quantidade, setQuantidade] = useState("");

	useEffect(() => {
		const controller = new AbortController();

		buscarCotacoes(controller.signal)
			.then((dados) => {
				setCotacoes(dados);
				setStatus(STATUS_OK);
			})
			.catch(() => {
				if (controller.signal.aborted) return;
				setStatus(STATUS_ERRO);
			});

		return () => controller.abort();
	}, []);

	const qtd = Number.parseFloat(quantidade);
	const simulacao = qtd > 0 ? simular(cotacoes[moeda], operacao, qtd) : null;

	function handleMoeda(event: ChangeEvent<HTMLSelectElement>) {
		const valor = event.target.value;
		if (isMoeda(valor)) setMoeda(valor);
	}

	function handleQuantidade(event: ChangeEvent<HTMLInputElement>) {
		setQuantidade(event.target.value);
	}

	function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
		// O resultado já é atualizado a cada alteração; o submit só evita o recarregamento.
		event.preventDefault();
	}

	return (
		<section id="cambio">
			{/* Coluna da esquerda */}
			<div className="cambio-intro">
				<p className="tag">Câmbio online</p>
				<h1>Simule seu câmbio em segundos</h1>
				<p className="lead">
					Veja a cotação do dia e descubra quanto você paga ou recebe antes de
					fechar a operação.
				</p>

				<div className="cotacoes">
					<QuoteCard titulo="USD · Dólar" cotacao={cotacoes.USD} />
					<QuoteCard titulo="EUR · Euro" cotacao={cotacoes.EUR} />
				</div>

				<p className="status" role="status" aria-live="polite">
					{status}
				</p>
			</div>

			{/* Simulador */}
			<form className="simulador" onSubmit={handleSubmit} noValidate>
				<h2>Simulador</h2>

				<div className="operacao" role="group" aria-label="Tipo de operação">
					{operacoes.map((item) => (
						<button
							key={item.valor}
							type="button"
							className={cx("operacao-btn", operacao === item.valor && "ativo")}
							aria-pressed={operacao === item.valor}
							onClick={() => setOperacao(item.valor)}
						>
							{item.rotulo}
						</button>
					))}
				</div>

				<SelectField
					label="Moeda"
					name="moeda"
					value={moeda}
					onChange={handleMoeda}
				>
					<option value="USD">USD - Dólar americano</option>
					<option value="EUR">EUR - Euro</option>
				</SelectField>

				<TextField
					label="Quantidade"
					type="number"
					name="quantidade"
					min={0}
					step="any"
					inputMode="decimal"
					placeholder="Ex.: 100"
					value={quantidade}
					onChange={handleQuantidade}
				/>

				<button type="submit" className="btn">
					Simular
				</button>

				<SimulationResult
					quantidade={quantidade}
					moeda={moeda}
					simulacao={simulacao}
				/>
			</form>
		</section>
	);
}
