import type { Metadata, Viewport } from "next";
import { Orbitron } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const orbitron = Orbitron({
	subsets: ["latin"],
	weight: ["400", "600", "700"],
	display: "swap",
	variable: "--font-orbitron",
});

export const metadata: Metadata = {
	title: {
		default: siteConfig.name,
		template: "SAT - %s",
	},
	description: siteConfig.description,
};

export const viewport: Viewport = {
	themeColor: "#000000",
};

type RootLayoutProps = {
	children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
	return (
		<html lang="pt-BR" className={orbitron.variable}>
			<body className="flex min-h-dvh flex-col font-sans antialiased">
				<Header />
				<main className="flex-1">{children}</main>
				<Footer />
			</body>
		</html>
	);
}
