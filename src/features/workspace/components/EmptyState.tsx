import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
	title: string;
	description?: string;
	icon?: ReactNode;
	action?: ReactNode;
	className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
	return (
		<div
			className={cn(
				"border-border bg-muted/30 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center",
				className
			)}
		>
			{icon && (
				<div className="text-muted-foreground" aria-hidden="true">
					{icon}
				</div>
			)}
			<p className="text-sm font-semibold">{title}</p>
			{description && <p className="text-muted-foreground max-w-sm text-xs">{description}</p>}
			{action}
		</div>
	);
}
