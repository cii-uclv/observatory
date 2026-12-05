"use client";

import { useState } from "react";
import Link from "next/link";

import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Edit3,
	KeyRound,
	Lock,
	Plus,
	Power,
	Search,
	Shield,
	Users,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	buttonVariants,
	Card,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Input,
	Skeleton,
} from "@/components/ui";
import { isDataError } from "@/lib/data";

import { useRolesList, useToggleRoleActive } from "../hooks/useRolesAdmin";
import type { RoleListItem, RolesAdminActor } from "../types";

import { ReadOnlyNotice } from "./ReadOnlyNotice";
import { RoleFormDialog } from "./RoleFormDialog";

interface RolesCatalogViewProps {
	actor: RolesAdminActor | null;
	isReadOnly?: boolean;
	canManage?: boolean;
}

const PAGE_SIZE = 10;

export function RolesCatalogView({
	actor,
	isReadOnly = false,
	canManage = true,
}: RolesCatalogViewProps) {
	const [search, setSearch] = useState("");
	const [estadoFilter, setEstadoFilter] = useState<"all" | "activo" | "inactivo">("all");
	const [asignableFilter, setAsignableFilter] = useState<"all" | "si" | "no">("all");
	const [page, setPage] = useState(1);

	const [dialogOpen, setDialogOpen] = useState(false);
	const [editingRole, setEditingRole] = useState<RoleListItem | null>(null);
	const [confirmRole, setConfirmRole] = useState<RoleListItem | null>(null);
	const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
		null
	);

	const filters = {
		search: search.trim() || undefined,
		activo: estadoFilter === "all" ? ("all" as const) : estadoFilter === "activo",
		es_asignable: asignableFilter === "all" ? ("all" as const) : asignableFilter === "si",
		page,
		page_size: PAGE_SIZE,
	};

	const { data, isLoading, isError, error, refetch } = useRolesList(actor, filters);
	const toggleMutation = useToggleRoleActive(actor);

	const canWrite = !isReadOnly && canManage;
	const roles = data?.results ?? [];
	const total = data?.count ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const hasActiveFilters = Boolean(
		search.trim() || estadoFilter !== "all" || asignableFilter !== "all"
	);

	function handleOpenCreate() {
		setEditingRole(null);
		setDialogOpen(true);
	}

	function handleOpenEdit(role: RoleListItem) {
		setEditingRole(role);
		setDialogOpen(true);
	}

	function handleClearFilters() {
		setSearch("");
		setEstadoFilter("all");
		setAsignableFilter("all");
		setPage(1);
	}

	async function handleConfirmToggle() {
		if (!confirmRole) {
			return;
		}
		setFeedback(null);
		try {
			const nextActive = !confirmRole.activo;
			await toggleMutation.mutateAsync({ codigo: confirmRole.codigo, activo: nextActive });
			setFeedback({
				type: "success",
				message: nextActive
					? `Rol ${confirmRole.codigo} activado correctamente.`
					: `Rol ${confirmRole.codigo} desactivado correctamente.`,
			});
			setConfirmRole(null);
		} catch (err) {
			setFeedback({
				type: "error",
				message: isDataError(err) ? err.detail : "No se pudo actualizar el estado del rol.",
			});
			setConfirmRole(null);
		}
	}

	return (
		<section aria-label="Catálogo de roles" className="space-y-4">
			{isReadOnly && <ReadOnlyNotice />}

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

			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-lg font-semibold tracking-tight">Catálogo de roles</h2>
					<p className="text-muted-foreground text-sm">
						Administra roles, su estado, asignabilidad y acceso a la matriz de permisos.
					</p>
				</div>
				{canWrite && (
					<Button type="button" onClick={handleOpenCreate}>
						<Plus className="mr-2 size-4" aria-hidden="true" />
						Nuevo rol
					</Button>
				)}
			</div>

			<Card>
				<div className="grid gap-3 md:grid-cols-4">
					<div className="relative md:col-span-2">
						<Search
							className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
							aria-hidden="true"
						/>
						<Input
							type="search"
							aria-label="Buscar roles"
							placeholder="Buscar por código, nombre o descripción..."
							className="pl-9"
							value={search}
							onChange={(event) => {
								setSearch(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<div>
						<label htmlFor="roles-filter-estado" className="sr-only">
							Filtrar por estado
						</label>
						<select
							id="roles-filter-estado"
							value={estadoFilter}
							onChange={(event) => {
								setEstadoFilter(event.target.value as "all" | "activo" | "inactivo");
								setPage(1);
							}}
							className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
						>
							<option value="all">Estado: Todos</option>
							<option value="activo">Solo activos</option>
							<option value="inactivo">Solo inactivos</option>
						</select>
					</div>

					<div>
						<label htmlFor="roles-filter-asignable" className="sr-only">
							Filtrar por asignabilidad
						</label>
						<select
							id="roles-filter-asignable"
							value={asignableFilter}
							onChange={(event) => {
								setAsignableFilter(event.target.value as "all" | "si" | "no");
								setPage(1);
							}}
							className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
						>
							<option value="all">Asignabilidad: Todos</option>
							<option value="si">Asignables</option>
							<option value="no">No asignables</option>
						</select>
					</div>
				</div>
			</Card>

			{isLoading ? (
				<Card className="space-y-3">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
				</Card>
			) : isError ? (
				<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
					<AlertTitle>No pudimos cargar los roles</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>
							{isDataError(error) ? error.detail : "Ocurrió un error al consultar el catálogo."}
						</span>
						<Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
							Reintentar
						</Button>
					</AlertDescription>
				</Alert>
			) : roles.length === 0 ? (
				<Card className="flex flex-col items-center justify-center py-12 text-center">
					<Shield className="text-muted-foreground mb-3 size-10" aria-hidden="true" />
					<h3 className="text-base font-semibold">No se encontraron roles</h3>
					<p className="text-muted-foreground mt-1 max-w-md text-sm">
						{hasActiveFilters
							? "Ningún rol coincide con los filtros aplicados."
							: "Aún no hay roles registrados en el catálogo."}
					</p>
					{hasActiveFilters && (
						<Button type="button" variant="outline" className="mt-4" onClick={handleClearFilters}>
							Limpiar filtros
						</Button>
					)}
				</Card>
			) : (
				<Card padding="none">
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead className="bg-muted/50 border-b text-xs uppercase">
								<tr>
									<th className="px-4 py-3 font-semibold">Rol</th>
									<th className="px-4 py-3 font-semibold">Orden</th>
									<th className="px-4 py-3 font-semibold">Asignabilidad</th>
									<th className="px-4 py-3 font-semibold">Estado</th>
									<th className="px-4 py-3 font-semibold">Usuarios</th>
									<th className="px-4 py-3 font-semibold">Permisos</th>
									<th className="px-4 py-3 text-right font-semibold">Acciones</th>
								</tr>
							</thead>
							<tbody className="divide-y">
								{roles.map((role) => {
									const canToggle = canWrite && !role.es_sistema && role.codigo !== "ADM-S";
									return (
										<tr key={role.codigo} className="hover:bg-muted/30 transition-colors">
											<td className="px-4 py-3">
												<div className="flex flex-wrap items-center gap-2">
													<Link
														href={`/panel/administracion/roles/${encodeURIComponent(role.codigo)}`}
														className="text-primary font-semibold hover:underline"
													>
														{role.nombre}
													</Link>
													<Badge variant="outline" className="font-mono text-xs">
														{role.codigo}
													</Badge>
													{role.es_sistema && (
														<Badge variant="secondary" className="gap-1 text-xs">
															<Lock className="size-3" aria-hidden="true" />
															Sistema
														</Badge>
													)}
												</div>
												<p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">
													{role.descripcion}
												</p>
											</td>
											<td className="px-4 py-3 font-mono text-xs">{role.orden}</td>
											<td className="px-4 py-3">
												{role.es_asignable ? (
													<Badge variant="success">Asignable</Badge>
												) : (
													<Badge variant="secondary">No asignable</Badge>
												)}
											</td>
											<td className="px-4 py-3">
												{role.activo ? (
													<Badge variant="success">Activo</Badge>
												) : (
													<Badge variant="destructive">Inactivo</Badge>
												)}
											</td>
											<td className="px-4 py-3">
												<span className="inline-flex items-center gap-1 text-xs font-medium">
													<Users className="text-muted-foreground size-3.5" aria-hidden="true" />
													{role.usuarios_activos}
												</span>
											</td>
											<td className="px-4 py-3">
												<span className="inline-flex items-center gap-1 text-xs font-medium">
													<KeyRound className="text-muted-foreground size-3.5" aria-hidden="true" />
													{role.total_permisos}
												</span>
											</td>
											<td className="px-4 py-3 text-right">
												<div className="flex items-center justify-end gap-1.5">
													<Link
														href={`/panel/administracion/roles/${encodeURIComponent(role.codigo)}`}
														className={buttonVariants({ variant: "outline", size: "sm" })}
													>
														Abrir
													</Link>
													{canWrite && (
														<Button
															type="button"
															variant="ghost"
															size="sm"
															aria-label={`Editar rol ${role.codigo}`}
															onClick={() => handleOpenEdit(role)}
														>
															<Edit3 className="size-4" aria-hidden="true" />
														</Button>
													)}
													{canToggle && (
														<Button
															type="button"
															variant="ghost"
															size="sm"
															aria-label={
																role.activo
																	? `Desactivar rol ${role.codigo}`
																	: `Activar rol ${role.codigo}`
															}
															onClick={() => setConfirmRole(role)}
														>
															<Power className="size-4" aria-hidden="true" />
														</Button>
													)}
												</div>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs">
						<p className="text-muted-foreground">
							Mostrando {roles.length} de {total} roles (página {page} de {totalPages}).
						</p>
						<div className="flex items-center gap-2">
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={page <= 1}
								onClick={() => setPage((current) => Math.max(1, current - 1))}
							>
								<ChevronLeft className="mr-1 size-4" aria-hidden="true" />
								Anterior
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={page >= totalPages}
								onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
							>
								Siguiente
								<ChevronRight className="ml-1 size-4" aria-hidden="true" />
							</Button>
						</div>
					</div>
				</Card>
			)}

			<RoleFormDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				actor={actor}
				role={editingRole}
				onSuccess={(message) => setFeedback({ type: "success", message })}
			/>

			<Dialog
				open={Boolean(confirmRole)}
				onOpenChange={(open) => {
					if (!open) {
						setConfirmRole(null);
					}
				}}
			>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>
							{confirmRole?.activo
								? `Desactivar rol ${confirmRole.codigo}`
								: `Activar rol ${confirmRole?.codigo}`}
						</DialogTitle>
						<DialogDescription>
							{confirmRole?.activo
								? "Al desactivar este rol, dejará de conceder permisos en la navegación simulada y no podrá asignarse a nuevos usuarios."
								: "Al activar este rol, volverá a aplicar sus permisos configurados y estará disponible según su asignabilidad."}
						</DialogDescription>
					</DialogHeader>
					<DialogFooter className="mt-4 gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => setConfirmRole(null)}
							disabled={toggleMutation.isPending}
						>
							Cancelar
						</Button>
						<Button
							type="button"
							variant={confirmRole?.activo ? "destructive" : "default"}
							onClick={() => void handleConfirmToggle()}
							disabled={toggleMutation.isPending}
						>
							{toggleMutation.isPending
								? "Aplicando..."
								: confirmRole?.activo
									? "Desactivar rol"
									: "Activar rol"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</section>
	);
}
