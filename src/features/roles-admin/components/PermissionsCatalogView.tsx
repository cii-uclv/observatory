"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	KeyRound,
	Plus,
	Search,
} from "lucide-react";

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

import { usePermissionsCatalog } from "../hooks/useRolesAdmin";
import type { PermissionListItem, RolesAdminActor } from "../types";

import { PermissionFormDialog } from "./PermissionFormDialog";
import { ReadOnlyNotice } from "./ReadOnlyNotice";

interface PermissionsCatalogViewProps {
	actor: RolesAdminActor | null;
	isReadOnly?: boolean;
	canManage?: boolean;
}

const PAGE_SIZE = 20;

export function PermissionsCatalogView({
	actor,
	isReadOnly = false,
	canManage = true,
}: PermissionsCatalogViewProps) {
	const [search, setSearch] = useState("");
	const [recursoFilter, setRecursoFilter] = useState("all");
	const [accionFilter, setAccionFilter] = useState("all");
	const [page, setPage] = useState(1);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [feedback, setFeedback] = useState<string | null>(null);

	const allQuery = usePermissionsCatalog(actor, { page: 1, page_size: 100 });
	const pageQuery = usePermissionsCatalog(actor, {
		search: search.trim() || undefined,
		recurso: recursoFilter === "all" ? undefined : recursoFilter,
		accion: accionFilter === "all" ? undefined : accionFilter,
		page,
		page_size: PAGE_SIZE,
	});

	const canWrite = !isReadOnly && canManage;

	const { recursos, acciones } = useMemo(() => {
		const items = allQuery.data?.results ?? [];
		const resourceSet = new Set<string>();
		const actionSet = new Set<string>();
		for (const entry of items) {
			resourceSet.add(entry.recurso);
			actionSet.add(entry.accion);
		}
		return {
			recursos: Array.from(resourceSet).sort(),
			acciones: Array.from(actionSet).sort(),
		};
	}, [allQuery.data]);

	const permissions = useMemo(() => pageQuery.data?.results ?? [], [pageQuery.data]);
	const total = pageQuery.data?.count ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const hasActiveFilters = Boolean(
		search.trim() || recursoFilter !== "all" || accionFilter !== "all"
	);

	const groupedPermissions = useMemo(() => {
		const groups = new Map<string, PermissionListItem[]>();
		for (const item of permissions) {
			const bucket = groups.get(item.recurso) ?? [];
			bucket.push(item);
			groups.set(item.recurso, bucket);
		}
		return Array.from(groups.entries());
	}, [permissions]);

	function handleClearFilters() {
		setSearch("");
		setRecursoFilter("all");
		setAccionFilter("all");
		setPage(1);
	}

	return (
		<section aria-label="Catálogo de permisos" className="space-y-4">
			{isReadOnly && <ReadOnlyNotice />}

			{feedback && (
				<Alert variant="success" icon={<CheckCircle2 className="size-4" />}>
					<AlertDescription>{feedback}</AlertDescription>
				</Alert>
			)}

			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-lg font-semibold tracking-tight">Catálogo de permisos atómicos</h2>
					<p className="text-muted-foreground text-sm">
						Permisos con patrón <code>recurso:accion</code> agrupados por recurso (RNF-05).
					</p>
				</div>
				{canWrite && (
					<Button type="button" onClick={() => setDialogOpen(true)}>
						<Plus className="mr-2 size-4" aria-hidden="true" />
						Nuevo permiso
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
							aria-label="Buscar permisos"
							placeholder="Buscar por código recurso:accion, nombre o descripción..."
							className="pl-9"
							value={search}
							onChange={(event) => {
								setSearch(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<div>
						<label htmlFor="permisos-filter-recurso" className="sr-only">
							Filtrar por recurso
						</label>
						<select
							id="permisos-filter-recurso"
							value={recursoFilter}
							onChange={(event) => {
								setRecursoFilter(event.target.value);
								setPage(1);
							}}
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

					<div>
						<label htmlFor="permisos-filter-accion" className="sr-only">
							Filtrar por acción
						</label>
						<select
							id="permisos-filter-accion"
							value={accionFilter}
							onChange={(event) => {
								setAccionFilter(event.target.value);
								setPage(1);
							}}
							className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
						>
							<option value="all">Acción: Todas</option>
							{acciones.map((accion) => (
								<option key={accion} value={accion}>
									{accion}
								</option>
							))}
						</select>
					</div>
				</div>
			</Card>

			{pageQuery.isLoading ? (
				<Card className="space-y-3">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
				</Card>
			) : pageQuery.isError ? (
				<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
					<AlertTitle>No pudimos cargar los permisos</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>
							{isDataError(pageQuery.error)
								? pageQuery.error.detail
								: "Ocurrió un error al consultar el catálogo de permisos."}
						</span>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => void pageQuery.refetch()}
						>
							Reintentar
						</Button>
					</AlertDescription>
				</Alert>
			) : groupedPermissions.length === 0 ? (
				<Card className="flex flex-col items-center justify-center py-12 text-center">
					<KeyRound className="text-muted-foreground mb-3 size-10" aria-hidden="true" />
					<h3 className="text-base font-semibold">No se encontraron permisos</h3>
					<p className="text-muted-foreground mt-1 max-w-md text-sm">
						{hasActiveFilters
							? "Ningún permiso coincide con los filtros seleccionados."
							: "Aún no hay permisos registrados en el catálogo."}
					</p>
					{hasActiveFilters && (
						<Button type="button" variant="outline" className="mt-4" onClick={handleClearFilters}>
							Limpiar filtros
						</Button>
					)}
				</Card>
			) : (
				<div className="space-y-4">
					{groupedPermissions.map(([recurso, items]) => (
						<Card key={recurso} padding="none">
							<div className="bg-muted/40 flex items-center justify-between border-b px-4 py-2.5">
								<div className="flex items-center gap-2">
									<span className="font-mono text-xs font-semibold uppercase">{recurso}</span>
									<Badge variant="secondary" className="text-xs">
										{items.length} {items.length === 1 ? "permiso" : "permisos"}
									</Badge>
								</div>
							</div>
							<div className="overflow-x-auto">
								<table className="w-full text-left text-sm">
									<thead className="border-b text-xs uppercase">
										<tr>
											<th className="px-4 py-2.5 font-semibold">Código</th>
											<th className="px-4 py-2.5 font-semibold">Descripción</th>
											<th className="px-4 py-2.5 font-semibold">Módulo</th>
											<th className="px-4 py-2.5 font-semibold">Roles asignados</th>
										</tr>
									</thead>
									<tbody className="divide-y">
										{items.map((permiso) => (
											<tr key={permiso.codigo} className="hover:bg-muted/20 transition-colors">
												<td className="px-4 py-3 whitespace-nowrap">
													<Badge variant="outline" className="font-mono text-xs">
														{permiso.codigo}
													</Badge>
												</td>
												<td className="px-4 py-3">
													<p className="font-medium">{permiso.nombre}</p>
													<p className="text-muted-foreground text-xs">{permiso.descripcion}</p>
												</td>
												<td className="px-4 py-3 whitespace-nowrap">
													<Badge variant="secondary" className="font-mono text-xs">
														{permiso.modulo}
													</Badge>
												</td>
												<td className="px-4 py-3">
													{permiso.roles.length === 0 ? (
														<span className="text-muted-foreground text-xs">Sin roles</span>
													) : (
														<div className="flex flex-wrap gap-1.5">
															{permiso.roles.map((roleCode) => (
																<Link
																	key={roleCode}
																	href={`/panel/administracion/roles/${encodeURIComponent(roleCode)}?tab=permisos`}
																	className="hover:opacity-80"
																>
																	<Badge variant="outline" className="font-mono text-xs">
																		{roleCode}
																	</Badge>
																</Link>
															))}
														</div>
													)}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</Card>
					))}

					<Card padding="none">
						<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
							<p className="text-muted-foreground">
								Mostrando {permissions.length} de {total} permisos (página {page} de {totalPages}).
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
				</div>
			)}

			<PermissionFormDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				actor={actor}
				onSuccess={(message) => setFeedback(message)}
			/>
		</section>
	);
}
