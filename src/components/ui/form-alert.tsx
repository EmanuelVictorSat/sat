import { cx } from "@/lib/cx";

type FormAlertProps = {
	message: string | null;
	variant?: "erro" | "sucesso";
};

// Mensagem geral do formulário (.alerta.erro / .alerta.sucesso)
export function FormAlert({ message, variant = "erro" }: FormAlertProps) {
	return (
		<div role="alert" hidden={!message} className={cx("alerta", variant)}>
			{message}
		</div>
	);
}
