import Link from "next/link";

export default function NotFound() {
	return (
		<section className="mx-auto max-w-3xl px-[clamp(1.25rem,5vw,4rem)] py-[clamp(4rem,12vw,9rem)]">
			<p className="mb-4 font-display text-limao">404</p>
			<h1 className="mb-4 font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.1]">
				Página não encontrada
			</h1>
			<p className="mb-10 max-w-[44ch] text-lg text-cinza">
				A página que você procura não existe ou foi movida.
			</p>
			<Link href="/" className="btn">
				Voltar ao início
			</Link>
		</section>
	);
}
