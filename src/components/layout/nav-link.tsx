"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavLinkProps = {
	href: string;
	children: ReactNode;
};

export function NavLink({ href, children }: NavLinkProps) {
	const pathname = usePathname();
	const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);

	return (
		<Link
			href={href}
			aria-current={isActive ? "page" : undefined}
			className="text-cinza transition-colors hover:text-limao"
		>
			{children}
		</Link>
	);
}
