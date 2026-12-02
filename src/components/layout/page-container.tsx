import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

const sizes = {
	sm: "max-w-md",
	md: "max-w-3xl",
	lg: "max-w-6xl",
} as const;

type PageContainerProps = {
	size?: keyof typeof sizes;
	children: ReactNode;
};

export function PageContainer({ size = "md", children }: PageContainerProps) {
	return (
		<div
			className={cx(
				"mx-auto px-[clamp(1.25rem,5vw,4rem)] py-[clamp(3rem,8vw,6rem)]",
				sizes[size],
			)}
		>
			{children}
		</div>
	);
}
