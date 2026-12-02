"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getSession, logout, type Session } from "@/lib/storage";

// O dashboard original estava vazio. Aqui só protegemos a rota (sem sessão,
// volta para o login) e mostramos quem está conectado.
export function DashboardContent() {
	const router = useRouter();
	const [session, setSession] = useState<Session | null>(null);

	useEffect(() => {
		const current = getSession();

		if (!current) {
			router.replace("/login");
			return;
		}

		setSession(current);
	}, [router]);

	if (!session) return null;

	function handleLogout() {
		logout();
		router.push("/");
	}

	return (
		<>
			<PageHeader title="Dashboard" description={`Olá, ${session.name}.`} />
			<Button variant="outline" onClick={handleLogout}>
				Sair
			</Button>
		</>
	);
}
