"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";

// Na tela de cadastro o botão vira "Entrar"; nas demais, "Abrir conta".
export function HeaderAction() {
	const pathname = usePathname();

	if (pathname === "/cadastro") {
		return (
			<ButtonLink href="/login" variant="outline">
				Entrar
			</ButtonLink>
		);
	}

	return <ButtonLink href="/cadastro">Abrir conta</ButtonLink>;
}
