export const siteConfig = {
	name: "SAT - Exchange Bank",
	shortName: "SAT",
	description:
		"Sistema Web acadêmico para simulação de serviços financeiros, com foco em câmbio de moedas e empréstimos.",
	nav: [
		{ href: "/", label: "Início" },
		{ href: "/cambio", label: "Câmbio" },
		{ href: "/emprestimos", label: "Empréstimos" },
	],
	footerLinks: [
		{ href: "#", label: "Termos de uso" },
		{ href: "#", label: "Privacidade" },
		{ href: "#", label: "Contato" },
	],
} as const;
