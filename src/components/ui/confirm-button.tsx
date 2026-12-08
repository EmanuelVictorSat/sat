"use client";

import { useEffect, useState } from "react";
import { Button } from "./button";

type ConfirmButtonProps = {
	label: string;
	confirmLabel?: string;
	onConfirm: () => void;
	disabled?: boolean;
};

// Botão de ação destrutiva em dois cliques: o primeiro pede confirmação,
// o segundo executa. Volta ao normal sozinho depois de alguns segundos.
export function ConfirmButton({
	label,
	confirmLabel = "Confirmar?",
	onConfirm,
	disabled,
}: ConfirmButtonProps) {
	const [armed, setArmed] = useState(false);

	useEffect(() => {
		if (!armed) return;
		const timer = setTimeout(() => setArmed(false), 3000);
		return () => clearTimeout(timer);
	}, [armed]);

	function handleClick() {
		if (!armed) {
			setArmed(true);
			return;
		}
		setArmed(false);
		onConfirm();
	}

	return (
		<Button
			variant={armed ? "danger" : "outline"}
			onClick={handleClick}
			disabled={disabled}
			aria-live="polite"
		>
			{armed ? confirmLabel : label}
		</Button>
	);
}
