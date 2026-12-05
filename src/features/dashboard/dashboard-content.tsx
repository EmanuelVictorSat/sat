"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextLink } from "@/components/ui/text-link";
import { brl } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

type Pedido = {
	id: string;
	valor: number;
	parcelas: number;
	valor_parcela: number;
	status: string;
	created_at: string;
};

// Área do cliente: a rota é protegida pelo proxy (sem sessão, volta para o
// login) e os dados vêm do Supabase, já filtrados pela RLS para o usuário.
export function DashboardContent() {
	const router = useRouter();
	const titleId = useId();
	const [nome, setNome] = useState<string | null>(null);
	const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
	const [erro, setErro] = useState<string | null>(null);

	useEffect(() => {
		let cancelado = false;

		async function carregar() {
			const supabase = createClient();
			const {
				data: { user },
			} = await supabase.auth.getUser();

			if (!user) {
				router.replace("/login");
				return;
			}

			const [perfil, lista] = await Promise.all([
				supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
				supabase
					.from("loan_requests")
					.select("id, valor, parcelas, valor_parcela, status, created_at")
					.order("created_at", { ascending: false }),
			]);

			if (cancelado) return;

			setNome(perfil.data?.nome ?? user.user_metadata?.nome ?? "cliente");

			if (lista.error) {
				console.error("[dashboard] pedidos:", lista.error.message);
				setErro("Não foi possível carregar seus pedidos.");
				return;
			}

			setPedidos(lista.data as Pedido[]);
		}

		carregar();

		return () => {
			cancelado = true;
		};
	}, [router]);

	if (nome === null) return null;

	async function handleLogout() {
		await createClient().auth.signOut();
		router.push("/");
		router.refresh();
	}

	return (
		<>
			<PageHeader title="Dashboard" description={`Olá, ${nome}.`} />

			<section aria-labelledby={titleId} className="cartao mb-8">
				<h2 id={titleId} className="mb-4 font-display text-lg font-semibold">
					Seus pedidos de empréstimo
				</h2>

				{erro ? (
					<FormAlert message={erro} />
				) : pedidos === null ? (
					<p className="text-cinza">Carregando...</p>
				) : pedidos.length === 0 ? (
					<p className="text-cinza">
						Você ainda não solicitou nenhum empréstimo.{" "}
						<TextLink href="/emprestimos">Ver opções</TextLink>
					</p>
				) : (
					<ul className="flex flex-col gap-4">
						{pedidos.map((pedido) => (
							<li
								key={pedido.id}
								className="flex flex-wrap items-center justify-between gap-2 border-b border-linha pb-4 last:border-0 last:pb-0"
							>
								<div>
									<p className="font-semibold">{brl(Number(pedido.valor))}</p>
									<p className="text-sm text-cinza">
										{pedido.parcelas} parcelas de{" "}
										{brl(Number(pedido.valor_parcela))}
									</p>
								</div>
								<div className="text-right text-sm text-cinza">
									<p>{pedido.status}</p>
									<p>{new Date(pedido.created_at).toLocaleDateString("pt-BR")}</p>
								</div>
							</li>
						))}
					</ul>
				)}
			</section>

			<Button variant="outline" onClick={handleLogout}>
				Sair
			</Button>
		</>
	);
}
