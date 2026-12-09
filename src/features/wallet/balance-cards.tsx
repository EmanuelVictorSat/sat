"use client";

import { FormAlert } from "@/components/ui/form-alert";
import { useWallet } from "@/hooks/use-wallet";
import { cx } from "@/lib/cx";
import { money } from "@/lib/format";
import type { Wallet } from "@/types/models";

type BalanceItem = {
	label: string;
	value: (wallet: Wallet) => string;
	hint: string;
	highlight?: boolean;
};

const items: BalanceItem[] = [
	{
		label: "Real",
		value: (w) => money(w.brl, "BRL"),
		hint: "Disponível em conta",
		highlight: true,
	},
	{ label: "Dólar", value: (w) => money(w.usd, "USD"), hint: "Saldo em USD" },
	{ label: "Euro", value: (w) => money(w.eur, "EUR"), hint: "Saldo em EUR" },
	{
		label: "Empréstimos",
		value: (w) => money(w.emprestimo, "BRL"),
		hint: "Total contratado",
	},
];

type BalanceCardsProps = {
	// "compact" é usado dentro do simulador de câmbio
	compact?: boolean;
};

// Cards de saldo. Leem a carteira pelo TanStack Query: qualquer compra,
// venda ou empréstimo invalida o cache e os valores se atualizam sozinhos.
export function BalanceCards({ compact = false }: BalanceCardsProps) {
	const { data: wallet, isPending, isError } = useWallet();

	if (isError) {
		return <FormAlert message="Não foi possível carregar seus saldos." />;
	}

	return (
		<section aria-label="Saldos" aria-busy={isPending}>
			<ul
				className={cx(
					"grid gap-3",
					compact ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4",
				)}
			>
				{items.map((item) => (
					<li
						key={item.label}
						className={cx(
							"rounded-xl border bg-superficie",
							compact ? "p-3" : "p-5",
							item.highlight ? "border-limao" : "border-linha",
						)}
					>
						<p className="text-xs uppercase tracking-wider text-cinza">
							{item.label}
						</p>
						{wallet ? (
							<p
								className={cx(
									"mt-1 break-words font-display font-semibold",
									compact ? "text-base" : "text-xl sm:text-2xl",
									item.highlight && "text-limao",
								)}
							>
								{item.value(wallet)}
							</p>
						) : (
							<div className="mt-2 h-7 w-3/4 animate-pulse rounded bg-linha" />
						)}
						{compact ? null : (
							<p className="mt-1 text-xs text-cinza">{item.hint}</p>
						)}
					</li>
				))}
			</ul>
		</section>
	);
}
