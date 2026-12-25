"use client";

import { useState } from "react";

import { Button, Card } from "@/components/ui";

import { usePermisos, useRolePermissions } from "../hooks";

interface RolePermissionsPanelProps {
	roleId: number;
	roleLabel: string;
}

export function RolePermissionsPanel({ roleId, roleLabel }: RolePermissionsPanelProps) {
	const [draft, setDraft] = useState<number[] | null>(null);
	const [feedback, setFeedback] = useState<string | null>(null);

	const { permisos, isLoading: loadingCatalog } = usePermisos({ page: 1, page_size: 100 });
	const { permissions, isLoading, isError, syncPermissions, syncPending } =
		useRolePermissions(roleId);

	const selected = draft ?? permissions.map((p) => p.permission_id);

	function toggle(id: number) {
		setDraft((prev) => {
			const base = prev ?? permissions.map((p) => p.permission_id);
			return base.includes(id) ? base.filter((item) => item !== id) : [...base, id];
		});
	}

	async function handleSave() {
		setFeedback(null);
		try {
			await syncPermissions(selected);
			setDraft(null);
			setFeedback("Permisos sincronizados.");
		} catch (err) {
			setFeedback(err instanceof Error ? err.message : "No se pudieron actualizar los permisos.");
		}
	}

	return (
		<Card className="p-5">
			<div className="mb-4 flex items-center justify-between gap-3">
				<div>
					<h2 className="text-lg font-semibold">Permisos de {roleLabel}</h2>
					<p className="text-muted-foreground text-sm">
						Sincroniza el conjunto exacto de permisos del rol.
					</p>
				</div>
				<Button size="sm" onClick={() => void handleSave()} disabled={syncPending}>
					{syncPending ? "Guardando…" : "Guardar permisos"}
				</Button>
			</div>

			{(isLoading || loadingCatalog) && (
				<p className="text-muted-foreground text-sm">Cargando permisos…</p>
			)}
			{isError && (
				<p className="text-destructive text-sm" role="alert">
					No se pudieron cargar los permisos del rol.
				</p>
			)}
			{feedback && <p className="text-muted-foreground mb-2 text-sm">{feedback}</p>}

			<div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
				{permisos.map((permiso) => (
					<label key={permiso.permission_id} className="flex items-start gap-2 text-sm">
						<input
							type="checkbox"
							checked={selected.includes(permiso.permission_id)}
							onChange={() => toggle(permiso.permission_id)}
						/>
						<span>
							<span className="font-mono text-xs">{permiso.code}</span>
							{permiso.description ? (
								<span className="text-muted-foreground block text-xs">{permiso.description}</span>
							) : null}
						</span>
					</label>
				))}
			</div>
		</Card>
	);
}
