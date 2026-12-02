import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { HeaderAction } from "./header-action";
import { NavLink } from "./nav-link";

export function Header() {
	return (
		<header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-linha bg-preto px-[clamp(1.25rem,5vw,4rem)] py-4">
			<Link href="/" className="font-display text-2xl tracking-tight">
				{siteConfig.shortName}
			</Link>

			<nav
				aria-label="Navegação principal"
				className="order-3 w-full sm:order-none sm:w-auto"
			>
				<ul className="flex gap-5 sm:gap-8">
					{siteConfig.nav.map((item) => (
						<li key={item.href}>
							<NavLink href={item.href}>{item.label}</NavLink>
						</li>
					))}
				</ul>
			</nav>

			<HeaderAction />
		</header>
	);
}
