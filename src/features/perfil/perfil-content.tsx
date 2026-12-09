"use client";

import { PageHeader } from "@/components/layout/page-header";
import { FormAlert } from "@/components/ui/form-alert";
import { ProfileCard } from "@/features/dashboard/profile-card";
import { BalanceCards } from "@/features/wallet/balance-cards";
import { TransactionHistory } from "@/features/wallet/transaction-history";
import { useProfile } from "@/hooks/use-profile";

// Página "Meu perfil": dados pessoais, saldos e extrato de operações.
export function PerfilContent() {
	const { data: profile, isPending, isError } = useProfile();

	if (isPending) {
		return (
			<p role="status" className="text-cinza">
				Carregando seu perfil...
			</p>
		);
	}

	if (isError) {
		return <FormAlert message="Não foi possível carregar seu perfil." />;
	}

	return (
		<>
			<PageHeader
				title="Meu perfil"
				description="Seus dados, saldos e todas as operações da conta."
			/>

			<div className="flex flex-col gap-8">
				<BalanceCards />
				<TransactionHistory />
				<ProfileCard profile={profile} />
			</div>
		</>
	);
}
