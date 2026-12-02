import { cx } from "@/lib/cx";

type PageHeaderProps = {
	title: string;
	description: string;
	compact?: boolean;
};

export function PageHeader({ title, description, compact }: PageHeaderProps) {
	return (
		<>
			<h1
				className={cx(
					"mb-4 font-display font-semibold leading-[1.1]",
					compact
						? "text-[clamp(2rem,5vw,3rem)]"
						: "text-[clamp(2rem,5vw,3.5rem)]",
				)}
			>
				{title}
			</h1>
			<p className={cx("mb-10 text-lg text-cinza", !compact && "max-w-[44ch]")}>
				{description}
			</p>
		</>
	);
}
