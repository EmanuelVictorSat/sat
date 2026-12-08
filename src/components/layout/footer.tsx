import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function Footer() {
	const year = new Date().getFullYear();

	return (
		<footer
			id="contato"
			className="flex flex-wrap items-center justify-between gap-4 border-t border-linha px-[clamp(1.25rem,5vw,4rem)] py-8 text-sm text-cinza"
		>
			<p>
				&copy; {year} {siteConfig.name}. Todos os direitos reservados.
			</p>
			<nav aria-label="Links do rodapé">
				<ul className="flex gap-6">
					{siteConfig.footerLinks.map((item) => (
						<li key={item.label}>
							<Link href={item.href} className="hover:text-limao">
								{item.label}
							</Link>
						</li>
					))}
				</ul>
			</nav>
		</footer>
	);
}
