import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { DashboardContent } from "@/features/dashboard/dashboard-content";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
	title: "Dashboard",
};

export default async function DashboardPage() {
	// Segunda camada de proteção (a primeira é o proxy.ts): valida a sessão
	// no servidor antes de renderizar qualquer dado.
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) redirect("/login?next=/dashboard");

	return (
		<PageContainer size="md">
			<DashboardContent />
		</PageContainer>
	);
}
