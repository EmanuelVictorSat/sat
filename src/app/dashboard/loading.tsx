import { PageContainer } from "@/components/layout/page-container";

// Exibido pelo App Router enquanto o servidor valida a sessão do /dashboard.
export default function DashboardLoading() {
	return (
		<PageContainer size="md">
			<div aria-busy="true" className="flex flex-col gap-8">
				<p role="status" className="sr-only">
					Carregando o dashboard...
				</p>
				<div className="h-12 w-2/3 animate-pulse rounded-xl bg-linha" />
				{[1, 2, 3].map((item) => (
					<div key={item} className="cartao">
						<div className="mb-6 h-6 w-1/3 animate-pulse rounded bg-linha" />
						<div className="h-24 animate-pulse rounded-xl bg-linha/60" />
					</div>
				))}
			</div>
		</PageContainer>
	);
}
