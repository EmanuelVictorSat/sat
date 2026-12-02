import { ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { HomeLoanCard } from "@/features/loans/home-loan-card";

export default function HomePage() {
	return (
		<>
			<section className="mx-auto max-w-6xl px-[clamp(1.25rem,5vw,4rem)] py-[clamp(4rem,12vw,9rem)]">
				<h1 className="mb-6 max-w-[14ch] font-display text-[clamp(2.5rem,8vw,5.5rem)] leading-[1.05] tracking-tighter">
					Exchange Bank
				</h1>
				<p className="mb-10 max-w-[40ch] text-xl text-cinza">
					Compre dólar com a cotação do dia e peça crédito sem sair do app.
				</p>
				<div className="flex flex-wrap gap-3">
					<ButtonLink href="/cadastro">Abrir conta</ButtonLink>
					<ButtonLink href="#servicos" variant="outline">
						Ver serviços
					</ButtonLink>
				</div>
			</section>

			<section id="servicos" className="bg-branco text-preto">
				<div className="mx-auto max-w-6xl px-[clamp(1.25rem,5vw,4rem)] py-[clamp(3rem,8vw,6rem)]">
					<h2 className="mb-4 font-display text-[clamp(1.75rem,4vw,2.75rem)] tracking-tight">
						Serviços
					</h2>

					<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] items-start gap-6">
						<article className="flex flex-col items-start gap-3 rounded-2xl border-2 border-t-8 border-preto border-t-limao bg-branco p-8 transition-transform hover:-translate-y-1">
							<h3 className="font-display text-2xl">Câmbio de moeda</h3>
							<p className="text-neutral-700">
								Simule operações de câmbio de moedas de forma rápida e segura.
							</p>
							<TextLink href="/cambio">Simule operação de Câmbio</TextLink>
						</article>

						<HomeLoanCard />
					</div>
				</div>
			</section>
		</>
	);
}
