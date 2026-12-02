"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { brl } from "@/lib/format";
import { findLoanOption, loanOptions } from "@/lib/loans";
import { getSession } from "@/lib/storage";
import { LoanOptions } from "./loan-options";

// Simulação de empréstimo da página /emprestimos
export function LoanRequest() {
	const router = useRouter();
	const titleId = useId();
	const [selectedId, setSelectedId] = useState(loanOptions[0].id);
	const selected = findLoanOption(selectedId);

	function handleRequest() {
		if (!getSession()) {
			const cadastrar = confirm(
				"Você precisa ter uma conta para solicitar um empréstimo. Deseja se cadastrar agora?",
			);

			router.push(cadastrar ? "/cadastro" : "/login");
			return;
		}

		alert("Você está conectado e pode continuar com a solicitação.");
	}

	return (
		<section aria-labelledby={titleId} className="cartao overflow-hidden p-0">
			<div className="p-[clamp(1.5rem,4vw,2.5rem)]">
				<h2 id={titleId} className="font-display text-xl font-semibold">
					Escolha o valor do seu empréstimo
				</h2>
				<p className="mt-1 text-sm text-cinza">
					Selecione uma das opções para ver as condições.
				</p>

				<LoanOptions
					variant="dark"
					value={selectedId}
					onChange={setSelectedId}
					className="mt-6"
				/>
			</div>

			<div className="bg-limao px-6 py-8 text-center text-preto sm:px-8">
				<p className="text-sm font-medium text-preto/75">
					em {selected.installments} parcelas de
				</p>
				<p className="mt-1 font-display text-[clamp(1.75rem,7vw,3rem)] font-bold tracking-tight">
					{brl(selected.installmentValue)}
				</p>

				<button
					type="button"
					onClick={handleRequest}
					className="mt-6 inline-block cursor-pointer rounded-full border-2 border-preto bg-preto px-6 py-3 font-semibold text-limao transition-colors hover:bg-transparent hover:text-preto focus-visible:outline-preto"
				>
					Solicitar este valor
				</button>
			</div>
		</section>
	);
}
