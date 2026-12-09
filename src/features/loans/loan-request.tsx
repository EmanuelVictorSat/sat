"use client";

import { useId, useState } from "react";
import { FormAlert } from "@/components/ui/form-alert";
import { TextLink } from "@/components/ui/text-link";
import { useCreateLoanRequest } from "@/hooks/use-loan-requests";
import { brl } from "@/lib/format";
import { findLoanOption, loanOptions } from "@/lib/loans";
import { useAuth } from "@/providers/auth-provider";
import { errorMessage } from "@/services/errors";
import { LoanOptions } from "./loan-options";

// Simulação de empréstimo da página /emprestimos.
// Quem está logado grava a solicitação no Supabase (CREATE).
export function LoanRequest() {
	const titleId = useId();
	const { user, loading } = useAuth();
	const createRequest = useCreateLoanRequest();
	const [selectedId, setSelectedId] = useState(loanOptions[0].id);
	const [needsLogin, setNeedsLogin] = useState(false);
	const selected = findLoanOption(selectedId);

	function handleSelect(id: string) {
		setSelectedId(id);
		setNeedsLogin(false);
		createRequest.reset();
	}

	function handleRequest() {
		if (!user) {
			setNeedsLogin(true);
			return;
		}

		setNeedsLogin(false);
		createRequest.mutate(selected);
	}

	const showFeedback =
		needsLogin || createRequest.isSuccess || createRequest.isError;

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
					onChange={handleSelect}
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
					disabled={loading || createRequest.isPending}
					className="mt-6 inline-block cursor-pointer rounded-full border-2 border-preto bg-preto px-6 py-3 font-semibold text-limao transition-colors hover:bg-transparent hover:text-preto focus-visible:outline-preto disabled:cursor-not-allowed disabled:opacity-60"
				>
					{createRequest.isPending ? "Enviando..." : "Solicitar este valor"}
				</button>
			</div>

			{showFeedback ? (
				<div className="flex flex-col gap-3 px-6 py-5 sm:px-8">
					{needsLogin ? (
						<p className="text-sm">
							Você precisa de uma conta para solicitar um empréstimo.{" "}
							<TextLink href="/login?next=/emprestimos">Entrar</TextLink> ou{" "}
							<TextLink href="/cadastro">abrir conta</TextLink>.
						</p>
					) : null}

					{createRequest.isSuccess ? (
						<>
							<FormAlert
								variant="sucesso"
								message={`Empréstimo aprovado! ${brl(selected.amount)} foram creditados no seu saldo em reais.`}
							/>
							<TextLink href="/perfil">Ver meus saldos</TextLink>
						</>
					) : null}

					{createRequest.isError ? (
						<FormAlert
							message={errorMessage(
								createRequest.error,
								"Não foi possível registrar a solicitação.",
							)}
						/>
					) : null}
				</div>
			) : null}
		</section>
	);
}
