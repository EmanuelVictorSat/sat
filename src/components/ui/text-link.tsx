import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
	return (
		<Link
			className={cx(
				"font-semibold underline decoration-limao decoration-[3px] underline-offset-4",
				className,
			)}
			{...props}
		/>
	);
}
