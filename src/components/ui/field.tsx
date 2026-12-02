import { type ComponentProps, useId } from "react";
import { cx } from "@/lib/cx";

type FieldOwnProps = {
	label: string;
	fieldClassName?: string;
};

type TextFieldProps = ComponentProps<"input"> &
	FieldOwnProps & {
		hint?: string;
	};

// Rótulo + input, usando o estilo `.campo` de globals.css
export function TextField({
	label,
	hint,
	fieldClassName,
	...inputProps
}: TextFieldProps) {
	const id = useId();
	const hintId = `${id}-dica`;

	return (
		<div className={cx("campo", fieldClassName)}>
			<label htmlFor={id}>{label}</label>
			<input
				{...inputProps}
				id={id}
				aria-describedby={hint ? hintId : undefined}
			/>
			{hint ? (
				<p id={hintId} className="text-xs text-cinza">
					{hint}
				</p>
			) : null}
		</div>
	);
}

type SelectFieldProps = ComponentProps<"select"> & FieldOwnProps;

// Rótulo + select, usando o estilo `.campo` de globals.css
export function SelectField({
	label,
	fieldClassName,
	children,
	...selectProps
}: SelectFieldProps) {
	const id = useId();

	return (
		<div className={cx("campo", fieldClassName)}>
			<label htmlFor={id}>{label}</label>
			<select {...selectProps} id={id}>
				{children}
			</select>
		</div>
	);
}
