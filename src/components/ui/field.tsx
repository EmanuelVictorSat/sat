import { type ComponentProps, useId } from "react";
import { cx } from "@/lib/cx";

type FieldOwnProps = {
	label: string;
	fieldClassName?: string;
	// Mensagem de erro de validação (React Hook Form + Zod)
	error?: string;
};

type TextFieldProps = ComponentProps<"input"> &
	FieldOwnProps & {
		hint?: string;
	};

const describedBy = (...ids: Array<string | false | undefined>) =>
	ids.filter(Boolean).join(" ") || undefined;

// Rótulo + input + erro, usando o estilo `.campo` de globals.css
export function TextField({
	label,
	hint,
	error,
	fieldClassName,
	...inputProps
}: TextFieldProps) {
	const id = useId();
	const hintId = `${id}-dica`;
	const errorId = `${id}-erro`;

	return (
		<div className={cx("campo", fieldClassName)}>
			<label htmlFor={id}>{label}</label>
			<input
				{...inputProps}
				id={id}
				aria-invalid={error ? true : undefined}
				aria-describedby={describedBy(hint && hintId, error && errorId)}
			/>
			{hint ? (
				<p id={hintId} className="text-xs text-cinza">
					{hint}
				</p>
			) : null}
			{error ? (
				<p id={errorId} className="campo-erro">
					{error}
				</p>
			) : null}
		</div>
	);
}

type SelectFieldProps = ComponentProps<"select"> & FieldOwnProps;

// Rótulo + select + erro, usando o estilo `.campo` de globals.css
export function SelectField({
	label,
	error,
	fieldClassName,
	children,
	...selectProps
}: SelectFieldProps) {
	const id = useId();
	const errorId = `${id}-erro`;

	return (
		<div className={cx("campo", fieldClassName)}>
			<label htmlFor={id}>{label}</label>
			<select
				{...selectProps}
				id={id}
				aria-invalid={error ? true : undefined}
				aria-describedby={describedBy(error && errorId)}
			>
				{children}
			</select>
			{error ? (
				<p id={errorId} className="campo-erro">
					{error}
				</p>
			) : null}
		</div>
	);
}
