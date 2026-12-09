import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { PerfilContent } from "@/features/perfil/perfil-content";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
	title: "Meu perfil",
};

export default async function PerfilPage() {
	// Segunda camada de proteção (a primeira é o proxy.ts).
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();

	if (!user) redirect("/login?next=/perfil");

	return (
		<PageContainer size="lg">
			<PerfilContent />
		</PageContainer>
	);
}
