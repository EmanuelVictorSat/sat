"use client";

import { cx } from "@/lib/cx";
import { type ToastVariant, useToastStore } from "@/stores/toast-store";

const variantClass: Record<ToastVariant, string> = {
	sucesso: "border-limao text-limao",
	erro: "border-erro text-erro",
	info: "border-branco text-branco",
};

// Lê a lista de avisos da store do Zustand. Fica no layout raiz.
export function Toaster() {
	const toasts = useToastStore((state) => state.toasts);
	const dismiss = useToastStore((state) => state.dismiss);

	return (
		<div
			aria-live="polite"
			className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-3 sm:left-auto sm:w-96"
		>
			{toasts.map((t) => (
				<div
					key={t.id}
					role={t.variant === "erro" ? "alert" : "status"}
					className={cx(
						"pointer-events-auto flex items-start justify-between gap-4 rounded-xl border bg-superficie px-4 py-3 text-sm shadow-lg shadow-black/50",
						variantClass[t.variant],
					)}
				>
					<span>{t.message}</span>
					<button
						type="button"
						onClick={() => dismiss(t.id)}
						aria-label="Fechar aviso"
						className="cursor-pointer text-cinza hover:text-branco"
					>
						✕
					</button>
				</div>
			))}
		</div>
	);
}
