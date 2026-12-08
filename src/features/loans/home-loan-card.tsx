"use client";

import { useState } from "react";
import { TextLink } from "@/components/ui/text-link";
import { brl } from "@/lib/format";
import { findLoanOption, loanOptions } from "@/lib/loans";
import { LoanOptions } from "./loan-options";

// Card "Empréstimo" da seção de serviços da página inicial
export function HomeLoanCard() {
	const [selectedId, setSelectedId] = useState(loanOptions[0].id);
	const selected = findLoanOption(selectedId);

	return (
		<article className="flex flex-col items-start gap-3 rounded-2xl border-2 border-t-8 border-preto border-t-limao bg-branco p-8 transition-transform hover:-translate-y-1">
			<h3 className="font-display text-2xl">Empréstimo</h3>
			<p className="text-neutral-700">
				Escolha um valor e veja as condições na hora.
			</p>

			<LoanOptions
				variant="light"
				value={selectedId}
				onChange={setSelectedId}
				className="w-full"
			/>

			<div className="w-full rounded-xl bg-preto px-4 py-6 text-center text-branco">
				<p className="text-sm text-cinza">
					em {selected.installments} parcelas de
				</p>
				<p className="mt-1 font-display text-3xl font-bold text-limao">
					{brl(selected.installmentValue)}
				</p>
			</div>

			<TextLink href="/emprestimos">Ver mais detalhes</TextLink>
			<p className="text-xs text-neutral-700">
				Valores fictícios e ilustrativos, sem validade financeira.
			</p>
		</article>
	);
}
