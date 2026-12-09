"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { ExchangeHistory } from "@/features/cambio/exchange-history";
import { LoanRequestsList } from "@/features/loans/loan-requests-list";
import { BalanceCards } from "@/features/wallet/balance-cards";
import { useProfile } from "@/hooks/use-profile";

export function DashboardContent() {
	const { data: profile, isPending, isError } = useProfile();

	if (isPending) {
		return (
			<p role="status" className="text-cinza">
				Carregando seus dados...
			</p>
		);
	}

	if (isError) {
		return <FormAlert message="Não foi possível carregar seus dados." />;
	}

	const primeiroNome = profile.nome.split(" ")[0];

	return (
		<>
			<PageHeader
				title="Dashboard"
				description={`Olá, ${primeiroNome}. Aqui estão seus saldos, empréstimos e simulações de câmbio.`}
			/>

			<div className="flex flex-col gap-8">
				<BalanceCards />
				<div className="flex flex-wrap gap-3">
					<ButtonLink href="/cambio">Comprar ou vender moeda</ButtonLink>
					<ButtonLink href="/perfil" variant="outline">
						Ver extrato completo
					</ButtonLink>
				</div>
				<LoanRequestsList />
				<ExchangeHistory />
			</div>
		</>
	);
}
