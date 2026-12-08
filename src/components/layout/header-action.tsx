"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { LogoutButton } from "@/features/auth/logout-button";
import { useAuth } from "@/providers/auth-provider";

// Logado: "Dashboard" e "Sair". Visitante: "Abrir conta" (ou "Entrar", na
// tela de cadastro).
export function HeaderAction() {
	const pathname = usePathname();
	const { user, loading } = useAuth();

	if (loading) return null;

	if (user) {
		return (
			<div className="flex items-center gap-3">
				<ButtonLink href="/dashboard">Dashboard</ButtonLink>
				<LogoutButton />
			</div>
		);
	}

	if (pathname === "/cadastro") {
		return (
			<ButtonLink href="/login" variant="outline">
				Entrar
			</ButtonLink>
		);
	}

	return <ButtonLink href="/cadastro">Abrir conta</ButtonLink>;
}
