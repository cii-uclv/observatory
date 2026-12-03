import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
	title: string;
	description?: string;
	actions?: ReactNode;
	breadcrumb?: ReactNode;
	meta?: ReactNode;
	className?: string;
}

/**
 * Shared workspace page header: breadcrumb, title, description, actions and
 * contextual metadata. See `docs/interface/02-navegacion.md` §5.
 */
export function PageHeader({
	title,
	description,
	actions,
	breadcrumb,
	meta,
	className,
}: PageHeaderProps) {
	return (
		<header className={cn("flex flex-col gap-3", className)}>
			{breadcrumb}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div className="min-w-0 space-y-1">
					<h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
					{description && <p className="text-muted-foreground max-w-2xl text-sm">{description}</p>}
				</div>
				{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
			</div>
			{meta && (
				<div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
					{meta}
				</div>
			)}
		</header>
	);
}
