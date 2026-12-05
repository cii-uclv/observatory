"use client";

import { useEffect, useMemo, useState } from "react";

import { AlertCircle, AlertTriangle, CheckCircle2, KeyRound, Plus, Search } from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	Card,
	Input,
	Skeleton,
} from "@/components/ui";
import { isDataError } from "@/lib/data";

import { usePermissionsCatalog, useUpdateRolePermissions } from "../hooks/useRolesAdmin";
import type { PermissionListItem, RoleDetail, RolesAdminActor } from "../types";

import { PermissionFormDialog } from "./PermissionFormDialog";

interface PermissionMatrixProps {
	role: RoleDetail;
	actor: RolesAdminActor | null;
	canWrite: boolean;
}

function sameCodeSet(a: readonly string[], b: readonly string[]): boolean {
	if (a.length !== b.length) {
		return false;
	}
	const setA = new Set(a);
	return b.every((code) => setA.has(code));
}

export function PermissionMatrix({ role, actor, canWrite }: PermissionMatrixProps) {
	const [search, setSearch] = useState("");
	const [recursoFilter, setRecursoFilter] = useState("all");
	const [draftSelection, setDraftSelection] = useState<string[] | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
		null
	);

	const catalogQuery = usePermissionsCatalog(actor, { page: 1, page_size: 100 });
	const updateMutation = useUpdateRolePermissions(actor, role.codigo);

	const selectedCodes = useMemo(
		() => draftSelection ?? role.permisos_codigos,
		[draftSelection, role.permisos_codigos]
	);
	const selectedSet = useMemo(() => new Set(selectedCodes), [selectedCodes]);
	const hasUnsavedChanges = useMemo(
		() => !sameCodeSet(selectedCodes, role.permisos_codigos),
		[role.permisos_codigos, selectedCodes]
	);

	useEffect(() => {
		if (!hasUnsavedChanges) {
			return;
		}
		function handleBeforeUnload(event: BeforeUnloadEvent) {
			event.preventDefault();
			event.returnValue = "";
		}
		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
		};
	}, [hasUnsavedChanges]);

	const allPermissions = useMemo(() => catalogQuery.data?.results ?? [], [catalogQuery.data]);

	const recursos = useMemo(() => {
		const set = new Set<string>();
		for (const item of allPermissions) {
			set.add(item.recurso);
		}
		return Array.from(set).sort();
	}, [allPermissions]);

	const filteredGroups = useMemo(() => {
		const term = search.trim().toLowerCase();
		const groups = new Map<string, PermissionListItem[]>();

		for (const item of allPermissions) {
			if (recursoFilter !== "all" && item.recurso !== recursoFilter) {
				continue;
			}
			if (
				term &&
				!item.codigo.toLowerCase().includes(term) &&
				!item.nombre.toLowerCase().includes(term) &&
				!item.descripcion.toLowerCase().includes(term)
			) {
				continue;
			}
			const bucket = groups.get(item.recurso) ?? [];
			bucket.push(item);
			groups.set(item.recurso, bucket);
		}

		return Array.from(groups.entries());
	}, [allPermissions, recursoFilter, search]);

	function togglePermission(code: string) {
		if (!canWrite) {
			return;
		}
		const next = new Set(selectedCodes);
		if (next.has(code)) {
			next.delete(code);
		} else {
			next.add(code);
		}
		setDraftSelection(Array.from(next));
	}

	function toggleResourceGroup(items: PermissionListItem[]) {
		if (!canWrite) {
			return;
		}
		const allSelected = items.every((item) => selectedSet.has(item.codigo));
		const next = new Set(selectedCodes);
		for (const item of items) {
			if (allSelected) {
				next.delete(item.codigo);
			} else {
				next.add(item.codigo);
			}
		}
		setDraftSelection(Array.from(next));
	}

	async function handleSave() {
		if (!canWrite) {
			return;
		}
		setFeedback(null);
		try {
			await updateMutation.mutateAsync(selectedCodes);
			setDraftSelection(null);
			setFeedback({
				type: "success",
				message: `Matriz de permisos de ${role.codigo} actualizada (${selectedCodes.length} permisos). La navegación simulada reflejará los cambios al cambiar a este rol.`,
			});
		} catch (error) {
			setFeedback({
				type: "error",
				message: isDataError(error) ? error.detail : "No se pudo guardar la matriz de permisos.",
			});
		}
	}

	return (
		<div className="space-y-4">
			{feedback && (
				<Alert
					variant={feedback.type === "success" ? "success" : "destructive"}
					icon={
						feedback.type === "success" ? (
							<CheckCircle2 className="size-4" />
						) : (
							<AlertCircle className="size-4" />
						)
					}
				>
					<AlertDescription>{feedback.message}</AlertDescription>
				</Alert>
			)}

			{hasUnsavedChanges && canWrite && (
				<Alert variant="warning" icon={<AlertTriangle className="size-4" />}>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>
							Tienes cambios sin guardar en la matriz de permisos ({selectedCodes.length}{" "}
							seleccionados).
						</span>
						<div className="flex items-center gap-2">
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={updateMutation.isPending}
								onClick={() => setDraftSelection(null)}
							>
								Descartar
							</Button>
							<Button
								type="button"
								size="sm"
								disabled={updateMutation.isPending}
								onClick={() => void handleSave()}
							>
								{updateMutation.isPending ? "Guardando..." : "Guardar permisos"}
							</Button>
						</div>
					</AlertDescription>
				</Alert>
			)}

			<Card>
				<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
					<div className="grid flex-1 gap-3 sm:grid-cols-3">
						<div className="relative sm:col-span-2">
							<Search
								className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
								aria-hidden="true"
							/>
							<Input
								type="search"
								aria-label="Buscar en la matriz de permisos"
								placeholder="Buscar permiso por código o nombre..."
								className="pl-9"
								value={search}
								onChange={(event) => setSearch(event.target.value)}
							/>
						</div>
						<div>
							<label htmlFor="matrix-filter-recurso" className="sr-only">
								Filtrar por recurso
							</label>
							<select
								id="matrix-filter-recurso"
								value={recursoFilter}
								onChange={(event) => setRecursoFilter(event.target.value)}
								className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
							>
								<option value="all">Recurso: Todos</option>
								{recursos.map((recurso) => (
									<option key={recurso} value={recurso}>
										{recurso}
									</option>
								))}
							</select>
						</div>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{canWrite && (
							<Button type="button" variant="outline" onClick={() => setDialogOpen(true)}>
								<Plus className="mr-1.5 size-4" aria-hidden="true" />
								Nuevo permiso
							</Button>
						)}
						{canWrite && (
							<Button
								type="button"
								disabled={!hasUnsavedChanges || updateMutation.isPending}
								onClick={() => void handleSave()}
							>
								{updateMutation.isPending ? "Guardando..." : "Guardar permisos"}
							</Button>
						)}
					</div>
				</div>
			</Card>

			{catalogQuery.isLoading ? (
				<Card className="space-y-3">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-16 w-full" />
					<Skeleton className="h-16 w-full" />
				</Card>
			) : catalogQuery.isError ? (
				<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
					<AlertTitle>No pudimos cargar el catálogo de permisos</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>
							{isDataError(catalogQuery.error)
								? catalogQuery.error.detail
								: "Ocurrió un error al consultar los permisos."}
						</span>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => void catalogQuery.refetch()}
						>
							Reintentar
						</Button>
					</AlertDescription>
				</Alert>
			) : filteredGroups.length === 0 ? (
				<Card className="flex flex-col items-center justify-center py-10 text-center">
					<KeyRound className="text-muted-foreground mb-2 size-9" aria-hidden="true" />
					<p className="font-medium">No hay permisos que coincidan con el filtro</p>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="mt-3"
						onClick={() => {
							setSearch("");
							setRecursoFilter("all");
						}}
					>
						Limpiar filtros
					</Button>
				</Card>
			) : (
				<div className="space-y-3">
					{filteredGroups.map(([recurso, items]) => {
						const selectedCount = items.filter((item) => selectedSet.has(item.codigo)).length;
						const allSelected = selectedCount === items.length;

						return (
							<Card key={recurso} padding="none">
								<div className="bg-muted/40 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
									<div className="flex items-center gap-2">
										<span className="font-mono text-xs font-semibold uppercase">{recurso}</span>
										<Badge variant="secondary" className="text-xs">
											{selectedCount}/{items.length} seleccionados
										</Badge>
									</div>
									{canWrite && (
										<Button
											type="button"
											variant="ghost"
											size="xs"
											onClick={() => toggleResourceGroup(items)}
										>
											{allSelected ? "Quitar todos" : "Seleccionar todos"}
										</Button>
									)}
								</div>

								<div className="divide-y">
									{items.map((permiso) => {
										const checked = selectedSet.has(permiso.codigo);
										return (
											<label
												key={permiso.codigo}
												className="hover:bg-muted/20 flex cursor-pointer items-start gap-3 px-4 py-3 text-sm transition-colors"
											>
												<input
													type="checkbox"
													className="mt-1 size-4 rounded border"
													checked={checked}
													disabled={!canWrite || updateMutation.isPending}
													onChange={() => togglePermission(permiso.codigo)}
												/>
												<div className="min-w-0 flex-1">
													<div className="flex flex-wrap items-center gap-2">
														<span className="font-medium">{permiso.nombre}</span>
														<Badge variant="outline" className="font-mono text-xs">
															{permiso.codigo}
														</Badge>
														<Badge variant="secondary" className="font-mono text-xs">
															{permiso.modulo}
														</Badge>
													</div>
													<p className="text-muted-foreground mt-0.5 text-xs">
														{permiso.descripcion}
													</p>
												</div>
											</label>
										);
									})}
								</div>
							</Card>
						);
					})}
				</div>
			)}

			<PermissionFormDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				actor={actor}
				onSuccess={(message) => setFeedback({ type: "success", message })}
			/>
		</div>
	);
}
