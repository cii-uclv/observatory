import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export default function Logo({
	width = 36,
	height = 36,
	showWordmark = true,
	tone = "default",
}: {
	width?: number;
	height?: number;
	showWordmark?: boolean;
	tone?: "default" | "inverse";
}) {
	const inverse = tone === "inverse";

	return (
		<Link
			href="/"
			className="group inline-flex items-center gap-3"
			aria-label="Ir al inicio de OCEM"
		>
			<span
				className={cn(
					"flex items-center justify-center rounded-md border p-1.5 transition-colors",
					inverse
						? "group-hover:border-primary/50 border-white/15 bg-white/5"
						: "border-border bg-surface-2 group-hover:border-primary/50"
				)}
			>
				<Image src="/building.png" alt="" width={width} height={height} aria-hidden="true" />
			</span>
			{showWordmark && (
				<span className="flex flex-col leading-none">
					<span
						className={cn(
							"font-mono text-[0.62rem] font-medium tracking-[0.18em] uppercase",
							inverse ? "text-neutral-400" : "text-muted-foreground"
						)}
					>
						Hub Central
					</span>
					<span
						className={cn(
							"font-display text-sm font-semibold tracking-[0.04em]",
							inverse ? "text-neutral-100" : "text-foreground"
						)}
					>
						OCEM
					</span>
				</span>
			)}
		</Link>
	);
}
