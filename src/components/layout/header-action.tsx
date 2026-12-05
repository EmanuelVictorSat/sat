"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

// Visitante: na tela de cadastro o botão vira "Entrar"; nas demais, "Abrir conta".
// Logado: mostra o primeiro nome (link para o dashboard) e o botão "Sair".
export function HeaderAction() {
	const pathname = usePathname();
	const router = useRouter();
	const [nome, setNome] = useState<string | null>(null);

	useEffect(() => {
		const supabase = createClient();

		// Dispara na carga (sessão atual) e a cada login/logout.
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_evento, sessao) => {
			const completo: string | undefined = sessao?.user.user_metadata?.nome;
			setNome(sessao ? (completo?.split(" ")[0] ?? "Minha conta") : null);
		});

		return () => subscription.unsubscribe();
	}, []);

	async function handleLogout() {
		await createClient().auth.signOut();
		router.push("/");
		router.refresh();
	}

	if (nome) {
		return (
			<div className="flex items-center gap-4">
				<Link
					href="/dashboard"
					className="text-cinza transition-colors hover:text-limao"
				>
					{nome}
				</Link>
				<Button variant="outline" onClick={handleLogout}>
					Sair
				</Button>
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
