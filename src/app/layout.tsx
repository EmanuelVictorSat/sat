import type { Metadata, Viewport } from "next";
import { Orbitron } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Toaster } from "@/components/ui/toaster";
import { siteConfig } from "@/lib/site";
import { AuthProvider } from "@/providers/auth-provider";
import { QueryProvider } from "@/providers/query-provider";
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
				<QueryProvider>
					<AuthProvider>
						<Header />
						<main className="flex-1">{children}</main>
						<Footer />
						<Toaster />
					</AuthProvider>
				</QueryProvider>
			</body>
		</html>
	);
}
