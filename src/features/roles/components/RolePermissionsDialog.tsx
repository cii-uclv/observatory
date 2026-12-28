"use client";

import { useState } from "react";

import {
	Button,
	Checkbox,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Skeleton,
} from "@/components/ui";

import { usePermisos, useRolePermissions } from "../hooks";

interface RolePermissionsDialogProps {
	roleId: number;
	roleCode: string;
	roleName: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function RolePermissionsDialog({
	roleId,
	roleCode,
	roleName,
	open,
	onOpenChange,
}: RolePermissionsDialogProps) {
	const [draft, setDraft] = useState<number[] | null>(null);
	const [error, setError] = useState<string | null>(null);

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
		setError(null);
		try {
			await syncPermissions(selected);
			setDraft(null);
			onOpenChange(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudieron actualizar los permisos.");
		}
	}

	const loading = isLoading || loadingCatalog;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-3xl flex-col">
				<DialogHeader>
					<DialogTitle>Permisos de {roleCode}</DialogTitle>
					<DialogDescription>
						Selecciona los permisos que tendrá el rol {roleName}.
					</DialogDescription>
				</DialogHeader>

				<div className="mt-4 min-h-0 flex-1">
					{loading && (
						<div aria-busy="true" aria-label="Cargando permisos">
							<div className="mb-3 flex items-center justify-between gap-2">
								<Skeleton className="h-4 w-44" />
								<Skeleton className="h-8 w-32" />
							</div>
							<div className="grid max-h-[50vh] grid-cols-1 gap-2 overflow-hidden sm:grid-cols-2">
								{Array.from({ length: 8 }).map((_, index) => (
									<div key={index} className="flex items-start gap-2.5 px-1 py-1">
										<Skeleton className="size-4 shrink-0 rounded-sm" />
										<div className="min-w-0 flex-1 space-y-1.5">
											<Skeleton className="h-3 w-28" />
											<Skeleton className="h-3 w-full" />
										</div>
									</div>
								))}
							</div>
						</div>
					)}
					{isError && (
						<p className="text-destructive text-sm" role="alert">
							No se pudieron cargar los permisos del rol.
						</p>
					)}
					{!loading && !isError && (
						<>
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

							<div className="grid max-h-[50vh] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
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
						</>
					)}

					{error && (
						<p className="text-destructive mt-3 text-sm" role="alert">
							{error}
						</p>
					)}
				</div>

				<DialogFooter className="mt-5">
					<DialogClose asChild>
						<Button type="button" variant="outline" disabled={syncPending}>
							Cancelar
						</Button>
					</DialogClose>
					<Button
						type="button"
						loading={syncPending}
						disabled={loading || isError}
						onClick={() => void handleSave()}
					>
						{syncPending ? "Guardando…" : "Guardar permisos"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
