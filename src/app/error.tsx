"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";

type ErrorPageProps = {
	error: Error & { digest?: string };
	reset: () => void;
};

// Limite de erro global do App Router: mostra uma mensagem amigável no lugar
// da página que falhou, sem derrubar o layout (header e footer continuam).
export default function ErrorPage({ error, reset }: ErrorPageProps) {
	useEffect(() => {
		console.error("[app] erro não tratado:", error);
	}, [error]);

	return (
		<section className="mx-auto max-w-3xl px-[clamp(1.25rem,5vw,4rem)] py-[clamp(4rem,12vw,9rem)]">
			<p className="mb-4 font-display text-erro">Erro</p>
			<h1 className="mb-4 font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.1]">
				Algo deu errado
			</h1>
			<p className="mb-10 max-w-[44ch] text-lg text-cinza">
				Não foi possível carregar esta página. Tente de novo em instantes.
			</p>
			<div className="flex flex-wrap gap-3">
				<Button onClick={reset}>Tentar novamente</Button>
				<ButtonLink href="/" variant="outline">
					Voltar ao início
				</ButtonLink>
			</div>
		</section>
	);
}
