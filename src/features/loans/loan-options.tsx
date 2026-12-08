import { useId } from "react";
import { brl } from "@/lib/format";
import { loanOptions } from "@/lib/loans";

const styles = {
	light: {
		label:
			"block cursor-pointer rounded-xl border-2 border-preto p-3 text-center transition-colors hover:bg-neutral-100 peer-checked:bg-limao peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-preto",
		caption: "block text-xs text-neutral-700",
		amount: "block text-sm font-bold",
	},
	dark: {
		label:
			"block cursor-pointer rounded-xl border-2 border-linha p-4 text-center text-branco transition-colors hover:border-limao peer-checked:border-limao peer-checked:bg-limao/10 peer-checked:text-limao peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-limao",
		caption: "block text-xs opacity-70",
		amount: "block text-lg font-bold",
	},
} as const;

type LoanOptionsProps = {
	value: string;
	onChange: (id: string) => void;
	variant: keyof typeof styles;
	className?: string;
};

export function LoanOptions({
	value,
	onChange,
	variant,
	className,
}: LoanOptionsProps) {
	const groupId = useId();
	const style = styles[variant];

	return (
		<fieldset className={className}>
			<legend className="sr-only">Valor do empréstimo</legend>

			<div className="grid gap-3 sm:grid-cols-3">
				{loanOptions.map((option) => {
					const inputId = `${groupId}-${option.id}`;

					return (
						<div key={option.id}>
							<input
								type="radio"
								name={groupId}
								id={inputId}
								className="peer sr-only"
								checked={value === option.id}
								onChange={() => onChange(option.id)}
							/>
							<label htmlFor={inputId} className={style.label}>
								<span className={style.caption}>Empréstimo de</span>
								<span className={style.amount}>{brl(option.amount)}</span>
							</label>
						</div>
					);
				})}
			</div>
		</fieldset>
	);
}
