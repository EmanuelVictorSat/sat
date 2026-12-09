"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { TextLink } from "@/components/ui/text-link";
import { BalanceCards } from "@/features/wallet/balance-cards";
import { useCreateExchangeOperation } from "@/hooks/use-exchange-operations";
import { useExecuteExchange, useWallet } from "@/hooks/use-wallet";
import { cx } from "@/lib/cx";
import { money, parseDecimal } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import {
	MOEDA_LABELS,
	MOEDAS,
	OPERACOES,
	type Operacao,
	type SimuladorInput,
	simuladorSchema,
} from "@/schemas/cambio";
import { errorMessage } from "@/services/errors";
import { toast } from "@/stores/toast-store";
import { cotacoesReferencia, simular } from "./cotacoes";
import { QuoteCard } from "./quote-card";
import { SimulationResult } from "./simulation-result";
import { useCotacoes } from "./use-cotacoes";

const STATUS_CARREGANDO = "Carregando cotações...";
const STATUS_OK = "Cotações atualizadas agora.";
const STATUS_ERRO =
	"Não foi possível buscar a cotação ao vivo. Usando valores de referência.";
const STATUS_DESATUALIZADO =
	"Não foi possível atualizar agora. Mostrando a última cotação obtida.";

const ROTULO_OPERACAO: Record<Operacao, string> = {
	compra: "Comprar",
	venda: "Vender",
};

const quantidadeSchema = simuladorSchema.shape.quantidade;

export function CambioSection() {
	const { user, loading } = useAuth();
	const { data, isPending, isError } = useCotacoes();
	const createOperation = useCreateExchangeOperation();
	const executeExchange = useExecuteExchange();
	const { data: wallet } = useWallet();
	const [erro, setErro] = useState<string | null>(null);
	const [precisaLogin, setPrecisaLogin] = useState(false);

	const {
		register,
		handleSubmit,
		setValue,
		watch,
		resetField,
		formState: { errors, isSubmitting },
	} = useForm<SimuladorInput>({
		resolver: zodResolver(simuladorSchema),
		// valida enquanto digita: o resultado e os erros aparecem na hora
		mode: "onChange",
		defaultValues: {
			operacao: "compra",
			moeda: "USD",
			quantidade: "",
			descricao: "",
		},
	});

	const operacao = watch("operacao");
	const moeda = watch("moeda");
	const quantidade = watch("quantidade");

	const cotacoes = data ?? cotacoesReferencia;

	let status = STATUS_OK;
	if (isPending) status = STATUS_CARREGANDO;
	else if (isError) status = data ? STATUS_DESATUALIZADO : STATUS_ERRO;

	// Só simula quando a quantidade passa na mesma validação do formulário.
	const quantidadeValida = quantidadeSchema.safeParse(quantidade).success;
	const qtd = quantidadeValida ? parseDecimal(quantidade) : null;
	const simulacao = qtd ? simular(cotacoes[moeda], operacao, qtd) : null;

	// Aviso antecipado de saldo (o banco confere de novo ao executar).
	let semSaldo: string | null = null;
	if (wallet && simulacao && qtd) {
		const saldoMoeda = moeda === "USD" ? wallet.usd : wallet.eur;
		if (operacao === "compra" && simulacao.total > wallet.brl) {
			semSaldo = `Saldo em reais insuficiente (disponível: ${money(wallet.brl, "BRL")}).`;
		} else if (operacao === "venda" && qtd > saldoMoeda) {
			semSaldo = `Saldo em ${moeda} insuficiente (disponível: ${money(saldoMoeda, moeda)}).`;
		}
	}

	// Executa a compra/venda: mexe nos saldos e entra no extrato.
	async function onExecute(values: SimuladorInput) {
		setErro(null);

		if (!user) {
			setPrecisaLogin(true);
			return;
		}

		try {
			await executeExchange.mutateAsync({
				operacao: values.operacao,
				moeda: values.moeda,
				quantidade: values.quantidade,
				cotacao: cotacoes[values.moeda][values.operacao],
			});
			toast.success(
				values.operacao === "compra"
					? `Compra de ${values.quantidade} ${values.moeda} realizada.`
					: `Venda de ${values.quantidade} ${values.moeda} realizada.`,
			);
			resetField("quantidade");
			resetField("descricao");
		} catch (error) {
			setErro(errorMessage(error, "Não foi possível realizar a operação."));
		}
	}

	async function onSubmit(values: SimuladorInput) {
		setErro(null);

		if (!user) {
			setPrecisaLogin(true);
			return;
		}

		try {
			await createOperation.mutateAsync({
				...values,
				cotacao: cotacoes[values.moeda][values.operacao],
			});
			toast.success("Simulação salva no seu histórico.");
			resetField("quantidade");
			resetField("descricao");
		} catch (error) {
			setErro(errorMessage(error, "Não foi possível salvar a simulação."));
		}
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
			<form className="simulador" onSubmit={handleSubmit(onExecute)} noValidate>
				<h2>Simulador</h2>

				{user ? <BalanceCards compact /> : null}

				<fieldset className="operacao">
					<legend className="sr-only">Tipo de operação</legend>
					{OPERACOES.map((item) => (
						<button
							key={item}
							type="button"
							className={cx("operacao-btn", operacao === item && "ativo")}
							aria-pressed={operacao === item}
							onClick={() =>
								setValue("operacao", item, { shouldValidate: true })
							}
						>
							{ROTULO_OPERACAO[item]}
						</button>
					))}
				</fieldset>

				<SelectField
					label="Moeda"
					error={errors.moeda?.message}
					{...register("moeda")}
				>
					{MOEDAS.map((m) => (
						<option key={m} value={m}>
							{MOEDA_LABELS[m]}
						</option>
					))}
				</SelectField>

				<TextField
					label="Quantidade"
					type="text"
					inputMode="decimal"
					autoComplete="off"
					placeholder="Ex.: 100 ou 99,90"
					error={errors.quantidade?.message}
					{...register("quantidade")}
				/>

				<SimulationResult
					quantidade={qtd}
					vazio={quantidade.trim() === ""}
					moeda={moeda}
					simulacao={simulacao}
				/>

				<TextField
					label="Descrição (opcional)"
					type="text"
					maxLength={80}
					placeholder="Ex.: Viagem para Lisboa"
					hint="Ajuda a identificar a simulação no seu histórico."
					error={errors.descricao?.message}
					{...register("descricao")}
				/>

				<FormAlert message={erro} />

				{precisaLogin && !user ? (
					<p className="text-sm">
						Entre na sua conta para comprar, vender ou salvar simulações.{" "}
						<TextLink href="/login?next=/cambio">Entrar</TextLink> ou{" "}
						<TextLink href="/cadastro">abrir conta</TextLink>.
					</p>
				) : null}

				{semSaldo ? <FormAlert message={semSaldo} /> : null}

				<div className="flex flex-col gap-3">
					<Button
						type="submit"
						className="w-full"
						disabled={loading || isSubmitting || Boolean(semSaldo)}
					>
						{executeExchange.isPending
							? "Processando..."
							: operacao === "compra"
								? "Comprar agora"
								: "Vender agora"}
					</Button>
					<Button
						variant="outline"
						className="w-full"
						disabled={loading || isSubmitting}
						onClick={handleSubmit(onSubmit)}
					>
						{createOperation.isPending
							? "Salvando..."
							: "Só salvar a simulação"}
					</Button>
				</div>

				{user ? (
					<p className="text-center text-xs text-cinza">
						Operações realizadas aparecem no{" "}
						<TextLink href="/perfil">seu perfil</TextLink>; simulações salvas,
						no <TextLink href="/dashboard">dashboard</TextLink>.
					</p>
				) : null}
			</form>
		</section>
	);
}
