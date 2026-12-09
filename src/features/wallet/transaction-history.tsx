"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { FormAlert } from "@/components/ui/form-alert";
import { TextLink } from "@/components/ui/text-link";
import { useTransactions } from "@/hooks/use-wallet";
import { cx } from "@/lib/cx";
import { formatDateTime, money, num } from "@/lib/format";
import type { Transaction, TransactionType } from "@/types/models";

const filters = [
	{ id: "todas", label: "Todas", tipos: null },
	{ id: "compras", label: "Compras", tipos: ["compra"] },
	{ id: "vendas", label: "Vendas", tipos: ["venda"] },
	{
		id: "emprestimos",
		label: "Empréstimos",
		tipos: ["emprestimo", "cancelamento_emprestimo"],
	},
] as const satisfies ReadonlyArray<{
	id: string;
	label: string;
	tipos: readonly TransactionType[] | null;
}>;

type FilterId = (typeof filters)[number]["id"];

const TITULOS: Record<TransactionType, string> = {
	saldo_inicial: "Saldo inicial",
	emprestimo: "Empréstimo",
	cancelamento_emprestimo: "Cancelamento de empréstimo",
	compra: "Compra de câmbio",
	venda: "Venda de câmbio",
};

function detalhe(t: Transaction) {
	if ((t.tipo === "compra" || t.tipo === "venda") && t.moeda) {
		return `${num(t.quantidade ?? 0)} ${t.moeda} · cotação ${money(t.cotacao ?? 0, "BRL")}`;
	}
	return t.descricao ?? "";
}

// Extrato de operações (saldo inicial, câmbio e empréstimos) com filtro.
export function TransactionHistory() {
	const { data: transactions, isPending, isError } = useTransactions();
	const [filter, setFilter] = useState<FilterId>("todas");

	const active = filters.find((f) => f.id === filter) ?? filters[0];
	const tipos: readonly TransactionType[] | null = active.tipos;
	const visible = tipos
		? transactions?.filter((t) => tipos.includes(t.tipo))
		: transactions;

	return (
		<Card title="Histórico de operações">
			<fieldset className="mb-6">
				<legend className="sr-only">Filtrar operações</legend>
				<div className="flex flex-wrap gap-2">
					{filters.map((f) => (
						<button
							key={f.id}
							type="button"
							aria-pressed={filter === f.id}
							onClick={() => setFilter(f.id)}
							className={cx(
								"cursor-pointer rounded-full border px-4 py-1.5 text-sm transition-colors",
								filter === f.id
									? "border-limao bg-limao text-preto"
									: "border-linha text-cinza hover:border-limao hover:text-branco",
							)}
						>
							{f.label}
						</button>
					))}
				</div>
			</fieldset>

			{isPending ? (
				<p role="status" className="text-cinza">
					Carregando histórico...
				</p>
			) : null}

			{isError ? (
				<FormAlert message="Não foi possível carregar seu histórico." />
			) : null}

			{visible?.length === 0 ? (
				<p className="text-cinza">
					Nenhuma operação aqui ainda. Faça uma{" "}
					<TextLink href="/cambio">operação de câmbio</TextLink> ou peça um{" "}
					<TextLink href="/emprestimos">empréstimo</TextLink>.
				</p>
			) : null}

			{visible && visible.length > 0 ? (
				<ul className="divide-y divide-linha">
					{visible.map((t) => (
						<li
							key={t.id}
							className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
						>
							<div className="min-w-0">
								<p className="font-semibold">{TITULOS[t.tipo]}</p>
								<p className="text-sm text-cinza">{detalhe(t)}</p>
								<p className="text-xs text-cinza">
									{formatDateTime(t.created_at)}
								</p>
							</div>
							<p
								className={cx(
									"font-display font-semibold",
									t.valor_brl >= 0 ? "text-limao" : "text-erro",
								)}
							>
								{t.valor_brl >= 0 ? "+" : "−"}{" "}
								{money(Math.abs(t.valor_brl), "BRL")}
							</p>
						</li>
					))}
				</ul>
			) : null}
		</Card>
	);
}
