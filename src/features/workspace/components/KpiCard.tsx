import type { ReactNode } from "react";

import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";

interface KpiCardProps {
	label: string;
	value: ReactNode;
	hint?: string;
	icon?: ReactNode;
	tone?: "default" | "success" | "warning" | "info" | "destructive";
}

const TONE_CLASSES: Record<NonNullable<KpiCardProps["tone"]>, string> = {
	default: "bg-primary/10 text-primary",
	success: "bg-success/10 text-success",
	warning: "bg-warning/15 text-warning",
	info: "bg-info/10 text-info",
	destructive: "bg-destructive/10 text-destructive",
};

export function KpiCard({ label, value, hint, icon, tone = "default" }: KpiCardProps) {
	return (
		<Card padding="sm" className="flex items-start gap-3">
			{icon && (
				<span
					className={cn(
						"flex size-10 shrink-0 items-center justify-center rounded-lg",
						TONE_CLASSES[tone]
					)}
					aria-hidden="true"
				>
					{icon}
				</span>
			)}
			<div className="min-w-0">
				<p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
					{label}
				</p>
				<p className="text-2xl font-bold tracking-tight">{value}</p>
				{hint && <p className="text-muted-foreground text-xs">{hint}</p>}
			</div>
		</Card>
	);
}
