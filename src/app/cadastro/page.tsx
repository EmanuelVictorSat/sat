import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
	title: "Cadastro",
};

export default function CadastroPage() {
	return (
		<PageContainer size="md">
			<PageHeader
				title="Abra sua conta"
				description="O cadastro é necessário para solicitar empréstimos. Você precisa ter 18 anos ou mais."
			/>
			<RegisterForm />
		</PageContainer>
	);
}
