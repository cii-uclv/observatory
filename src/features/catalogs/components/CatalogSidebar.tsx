"use client";

import { Database } from "lucide-react";

import { Badge, Skeleton } from "@/components/ui";
import type { CatalogKey, CatalogSummary } from "@/lib/catalogs";
import { cn } from "@/lib/utils";

interface CatalogSidebarProps {
	summaries: CatalogSummary[];
	selected: CatalogKey;
	onSelect: (key: CatalogKey) => void;
	loading?: boolean;
}

export function CatalogSidebar({ summaries, selected, onSelect, loading }: CatalogSidebarProps) {
	return (
		<nav aria-label="Catálogos disponibles" className="space-y-2">
			<h2 className="text-muted-foreground px-1 text-xs font-semibold tracking-wide uppercase">
				Catálogos
			</h2>

			{loading ? (
				<div className="space-y-2">
					{Array.from({ length: 6 }).map((_, index) => (
						<Skeleton key={index} className="h-12 w-full" />
					))}
				</div>
			) : (
				<ul className="space-y-1">
					{summaries.map((summary) => {
						const isActive = summary.key === selected;
						return (
							<li key={summary.key}>
								<button
									type="button"
									onClick={() => onSelect(summary.key)}
									aria-current={isActive ? "true" : undefined}
									className={cn(
										"flex w-full items-start justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors",
										isActive
											? "border-primary bg-primary/5 text-primary"
											: "border-border hover:bg-muted/50 text-foreground"
									)}
								>
									<span className="flex min-w-0 items-start gap-2">
										<Database className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
										<span className="min-w-0">
											<span className="block truncate font-medium">{summary.label}</span>
											<span className="text-muted-foreground block truncate text-xs">
												{summary.total} valores
											</span>
										</span>
									</span>
									{summary.inactivos > 0 && (
										<Badge variant="secondary" className="shrink-0 text-xs">
											{summary.inactivos} inact.
										</Badge>
									)}
								</button>
							</li>
						);
					})}
				</ul>
			)}
		</nav>
	);
}
