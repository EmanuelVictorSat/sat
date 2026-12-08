import type { Metadata } from "next";
import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
	title: "Entrar",
};

export default function LoginPage() {
	return (
		<PageContainer size="sm">
			<PageHeader
				compact
				title="Entrar no SAT"
				description="Use seu CPF e sua senha para acessar a conta e solicitar empréstimos."
			/>
			{/* useSearchParams (no formulário) exige Suspense no build */}
			<Suspense>
				<LoginForm />
			</Suspense>
		</PageContainer>
	);
}
