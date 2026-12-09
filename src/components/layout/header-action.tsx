"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { LogoutButton } from "@/features/auth/logout-button";
import { useAuth } from "@/providers/auth-provider";

// Logado: "Dashboard", "Meu perfil" e "Sair". Visitante: "Abrir conta" (ou "Entrar", na
// tela de cadastro).
export function HeaderAction() {
	const pathname = usePathname();
	const { user, loading } = useAuth();

	if (loading) return null;

	if (user) {
		return (
			<div className="flex flex-wrap items-center gap-3">
				<ButtonLink href="/dashboard">Dashboard</ButtonLink>
				<ButtonLink href="/perfil" variant="outline">
					Meu perfil
				</ButtonLink>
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
