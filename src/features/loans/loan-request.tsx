"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { brl } from "@/lib/format";
import { findLoanOption, loanOptions } from "@/lib/loans";
import { createClient } from "@/lib/supabase/client";
import { LoanOptions } from "./loan-options";

// Simulação de empréstimo da página /emprestimos
export function LoanRequest() {
	const router = useRouter();
	const titleId = useId();
	const [selectedId, setSelectedId] = useState(loanOptions[0].id);
	const [enviando, setEnviando] = useState(false);
	const selected = findLoanOption(selectedId);

	async function handleRequest() {
		const supabase = createClient();
		const {
			data: { user },
		} = await supabase.auth.getUser();

		if (!user) {
			const cadastrar = confirm(
				"Você precisa ter uma conta para solicitar um empréstimo. Deseja se cadastrar agora?",
			);

			router.push(cadastrar ? "/cadastro" : "/login");
			return;
		}

		setEnviando(true);

		// user_id é preenchido pelo banco (auth.uid()) e a RLS só aceita o próprio.
		const { error } = await supabase.from("loan_requests").insert({
			valor: selected.amount,
			parcelas: selected.installments,
			valor_parcela: selected.installmentValue,
		});

		setEnviando(false);

		if (error) {
			console.error("[emprestimo] insert falhou:", error.code, error.message);
			alert("Não foi possível registrar a solicitação. Tente novamente.");
			return;
		}

		alert(
			"Solicitação simulada registrada! Você pode acompanhá-la no dashboard.",
		);
		router.push("/dashboard");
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
					disabled={enviando}
					className="mt-6 inline-block cursor-pointer rounded-full border-2 border-preto bg-preto px-6 py-3 font-semibold text-limao transition-colors hover:bg-transparent hover:text-preto focus-visible:outline-preto disabled:cursor-wait disabled:opacity-60"
				>
					{enviando ? "Enviando..." : "Solicitar este valor"}
				</button>
			</div>
		</section>
	);
}
