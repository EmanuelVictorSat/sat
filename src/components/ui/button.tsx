import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

const variants = {
	primary: "btn",
	outline:
		"inline-block rounded-full border-2 border-branco px-6 py-3 font-semibold text-branco transition-colors hover:bg-branco hover:text-preto",
	danger:
		"inline-block rounded-full border-2 border-erro bg-erro px-6 py-3 font-semibold text-preto transition-colors hover:bg-transparent hover:text-erro",
} as const;

type Variant = keyof typeof variants;

type ButtonLinkProps = ComponentProps<typeof Link> & {
	variant?: Variant;
};

export function ButtonLink({
	variant = "primary",
	className,
	...props
}: ButtonLinkProps) {
	return <Link className={cx(variants[variant], className)} {...props} />;
}

type ButtonProps = ComponentProps<"button"> & {
	variant?: Variant;
};

export function Button({
	variant = "primary",
	type = "button",
	className,
	...props
}: ButtonProps) {
	return (
		<button
			type={type}
			className={cx(
				variants[variant],
				"cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
				className,
			)}
			{...props}
		/>
	);
}
