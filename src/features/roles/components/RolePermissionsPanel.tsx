"use client";

import { useState } from "react";

import { Button, Card, Checkbox } from "@/components/ui";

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

	const allSelected = permisos.length > 0 && selected.length === permisos.length;

	function toggleAll() {
		setDraft(allSelected ? [] : permisos.map((permiso) => permiso.permission_id));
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

			<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
				<span className="text-muted-foreground text-xs" role="status">
					{selected.length} de {permisos.length} permisos seleccionados
				</span>
				<Button
					type="button"
					size="sm"
					variant="ghost"
					onClick={toggleAll}
					disabled={permisos.length === 0}
				>
					{allSelected ? "Quitar todos" : "Seleccionar todos"}
				</Button>
			</div>

			<div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
				{permisos.map((permiso) => (
					<Checkbox
						key={permiso.permission_id}
						checked={selected.includes(permiso.permission_id)}
						onChange={() => toggle(permiso.permission_id)}
						label={<span className="font-mono text-xs">{permiso.code}</span>}
						description={permiso.description ?? undefined}
						containerClassName="rounded-sm px-1 py-0.5 hover:bg-accent/50"
					/>
				))}
			</div>
		</Card>
	);
}
