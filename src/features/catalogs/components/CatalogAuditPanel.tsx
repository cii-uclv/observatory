"use client";

import { History } from "lucide-react";

import { Badge, Card, Skeleton } from "@/components/ui";
import type { CatalogAuditEntry } from "@/lib/catalogs";

const OPERATION_LABELS: Record<string, string> = {
	crear: "Alta",
	actualizar: "Actualización",
	eliminar: "Baja",
};

function formatDate(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}
	return new Intl.DateTimeFormat("es", {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(date);
}

interface CatalogAuditPanelProps {
	entries: CatalogAuditEntry[];
	loading?: boolean;
}

export function CatalogAuditPanel({ entries, loading }: CatalogAuditPanelProps) {
	return (
		<Card className="space-y-3">
			<div className="flex items-center gap-2">
				<History className="text-muted-foreground size-4" aria-hidden="true" />
				<h3 className="text-sm font-semibold">Auditoría reciente del catálogo</h3>
			</div>

			{loading ? (
				<div className="space-y-2">
					<Skeleton className="h-8 w-full" />
					<Skeleton className="h-8 w-full" />
				</div>
			) : entries.length === 0 ? (
				<p className="text-muted-foreground text-sm">
					Aún no hay cambios auditados para este catálogo en la sesión demo.
				</p>
			) : (
				<ul className="divide-y text-sm">
					{entries.map((entry) => (
						<li key={entry.log_id} className="flex flex-col gap-1 py-2 first:pt-0 last:pb-0">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="outline" className="font-mono text-xs">
									{entry.entidad_id}
								</Badge>
								<Badge variant="secondary" className="text-xs">
									{OPERATION_LABELS[entry.operacion] ?? entry.operacion}
								</Badge>
								<span className="text-muted-foreground text-xs">{entry.actor_rol}</span>
								<span className="text-muted-foreground ml-auto text-xs">
									{formatDate(entry.fecha)}
								</span>
							</div>
							{entry.justificacion && (
								<p className="text-muted-foreground text-xs">{entry.justificacion}</p>
							)}
						</li>
					))}
				</ul>
			)}
		</Card>
	);
}
