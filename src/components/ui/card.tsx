import { type ReactNode, useId } from "react";
import { cx } from "@/lib/cx";

type CardProps = {
	title: string;
	// Botões ou links exibidos ao lado do título (ex.: "Editar")
	actions?: ReactNode;
	className?: string;
	children: ReactNode;
};

// Seção em cartão com título acessível (aria-labelledby). Reutilizada no
// dashboard: perfil, solicitações de empréstimo e histórico de câmbio.
export function Card({ title, actions, className, children }: CardProps) {
	const titleId = useId();

	return (
		<section aria-labelledby={titleId} className={cx("cartao", className)}>
			<div className="mb-6 flex flex-wrap items-center justify-between gap-3">
				<h2 id={titleId} className="font-display text-xl font-semibold">
					{title}
				</h2>
				{actions}
			</div>
			{children}
		</section>
	);
}
