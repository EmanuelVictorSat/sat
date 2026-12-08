import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { LoanRequest } from "@/features/loans/loan-request";

export const metadata: Metadata = {
	title: "Empréstimos",
};

export default function EmprestimosPage() {
	return (
		<PageContainer size="md">
			<PageHeader
				title="Empréstimos"
				description="Veja as condições na hora e escolha o valor que precisa."
			/>
			<LoanRequest />
			<p className="mt-6 text-center text-xs text-cinza">
				Projeto acadêmico. Todos os valores são fictícios e ilustrativos, sem
				validade financeira.
			</p>
		</PageContainer>
	);
}
