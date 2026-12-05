"use client";

import { useMemo, useState } from "react";

import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	Database,
	Pencil,
	Plus,
	Power,
	RotateCcw,
	Search,
	ShieldAlert,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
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
import {
	useCatalogAudit,
	useCatalogItems,
	useCatalogSummaries,
	useToggleCatalogItemActive,
} from "@/hooks/use-catalogs";
import {
	type CatalogItemRecord,
	type CatalogKey,
	type CatalogsActor,
	DEFAULT_CATALOG_KEY,
	getCatalogDefinition,
} from "@/lib/catalogs";
import { isDataError } from "@/lib/data";

import { CatalogAuditPanel } from "./CatalogAuditPanel";
import { CatalogItemFormDialog } from "./CatalogItemFormDialog";
import { CatalogSidebar } from "./CatalogSidebar";

interface CatalogAdminViewProps {
	actor: CatalogsActor | null;
	isReadOnly?: boolean;
	canManage?: boolean;
}

const PAGE_SIZE = 20;

function metadataEntries(metadata?: Record<string, unknown>): [string, string][] {
	if (!metadata) {
		return [];
	}
	return Object.entries(metadata).map(([key, value]) => [
		key,
		typeof value === "object" ? JSON.stringify(value) : String(value),
	]);
}

export function CatalogAdminView({
	actor,
	isReadOnly = false,
	canManage = true,
}: CatalogAdminViewProps) {
	const canWrite = !isReadOnly && canManage;

	const [selected, setSelected] = useState<CatalogKey>(DEFAULT_CATALOG_KEY);
	const [search, setSearch] = useState("");
	const [activoFilter, setActivoFilter] = useState<"all" | "active" | "inactive">("all");
	const [ordering, setOrdering] = useState("orden,codigo");
	const [page, setPage] = useState(1);
	const [formOpen, setFormOpen] = useState(false);
	const [editingItem, setEditingItem] = useState<CatalogItemRecord | null>(null);
	const [pendingToggle, setPendingToggle] = useState<{
		item: CatalogItemRecord;
		next: boolean;
	} | null>(null);
	const [feedback, setFeedback] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);

	const summariesQuery = useCatalogSummaries();
	const definition = getCatalogDefinition(selected);

	const filters = useMemo(
		() => ({
			search: search.trim() || undefined,
			activo: activoFilter === "all" ? undefined : activoFilter === "active" ? true : false,
			ordering,
			page,
			page_size: PAGE_SIZE,
		}),
		[activoFilter, ordering, page, search]
	);

	const itemsQuery = useCatalogItems(selected, filters);
	const auditQuery = useCatalogAudit(selected);
	const toggleMutation = useToggleCatalogItemActive(actor, selected);

	const items = itemsQuery.data?.results ?? [];
	const total = itemsQuery.data?.count ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const hasActiveFilters = Boolean(search.trim() || activoFilter !== "all");

	function handleSelect(key: CatalogKey) {
		setSelected(key);
		setSearch("");
		setActivoFilter("all");
		setOrdering("orden,codigo");
		setPage(1);
		setFeedback(null);
		setActionError(null);
	}

	function openCreate() {
		setEditingItem(null);
		setFormOpen(true);
	}

	function openEdit(item: CatalogItemRecord) {
		setEditingItem(item);
		setFormOpen(true);
	}

	async function handleToggle() {
		if (!pendingToggle) {
			return;
		}
		setActionError(null);
		try {
			const updated = await toggleMutation.mutateAsync({
				codigo: pendingToggle.item.codigo,
				activo: pendingToggle.next,
			});
			setFeedback(
				pendingToggle.next
					? `Valor "${updated.codigo}" reactivado.`
					: `Valor "${updated.codigo}" desactivado. Ya no aparecerá en formularios ni filtros.`
			);
			setPendingToggle(null);
		} catch (error) {
			setActionError(
				isDataError(error)
					? error.detail
					: "No se pudo actualizar el estado del valor del catálogo."
			);
			setPendingToggle(null);
		}
	}

	function requestToggle(item: CatalogItemRecord) {
		const next = item.activo === false;
		if (next) {
			void toggleMutation.mutateAsync({ codigo: item.codigo, activo: true }).then(
				(updated) => setFeedback(`Valor "${updated.codigo}" reactivado.`),
				(error) =>
					setActionError(
						isDataError(error) ? error.detail : "No se pudo reactivar el valor del catálogo."
					)
			);
			return;
		}
		setPendingToggle({ item, next: false });
	}

	return (
		<section aria-label="Catálogos y datos maestros" className="space-y-4">
			{isReadOnly && (
				<Alert icon={<ShieldAlert className="size-4" />}>
					<AlertTitle>Modo solo lectura</AlertTitle>
					<AlertDescription>
						El rol de simulación SIS-O puede consultar y validar los catálogos, pero no
						modificarlos.
					</AlertDescription>
				</Alert>
			)}

			{feedback && (
				<Alert variant="success" icon={<CheckCircle2 className="size-4" />}>
					<AlertDescription>{feedback}</AlertDescription>
				</Alert>
			)}

			{actionError && (
				<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
					<AlertDescription>{actionError}</AlertDescription>
				</Alert>
			)}

			<div className="grid gap-4 lg:grid-cols-[280px_1fr]">
				<Card padding="sm">
					<CatalogSidebar
						summaries={summariesQuery.data ?? []}
						selected={selected}
						onSelect={handleSelect}
						loading={summariesQuery.isLoading}
					/>
				</Card>

				<div className="min-w-0 space-y-4">
					<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
						<div>
							<div className="flex items-center gap-2">
								<Database className="text-muted-foreground size-4" aria-hidden="true" />
								<h2 className="text-lg font-semibold tracking-tight">{definition.label}</h2>
								<Badge variant="secondary" className="text-xs">
									{total}
								</Badge>
							</div>
							<p className="text-muted-foreground mt-1 max-w-2xl text-sm">
								{definition.description}
							</p>
						</div>
						{canWrite && (
							<Button type="button" onClick={openCreate}>
								<Plus className="mr-2 size-4" aria-hidden="true" />
								Nuevo valor
							</Button>
						)}
					</div>

					<Card>
						<div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
							<div className="relative">
								<Search
									className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
									aria-hidden="true"
								/>
								<Input
									type="search"
									aria-label={`Buscar ${definition.itemLabel}`}
									placeholder={`Buscar ${definition.itemLabel}...`}
									className="pl-9"
									value={search}
									onChange={(event) => {
										setSearch(event.target.value);
										setPage(1);
									}}
								/>
							</div>

							<div>
								<label htmlFor="catalogo-filter-estado" className="sr-only">
									Filtrar por estado
								</label>
								<select
									id="catalogo-filter-estado"
									value={activoFilter}
									onChange={(event) => {
										setActivoFilter(event.target.value as typeof activoFilter);
										setPage(1);
									}}
									className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
								>
									<option value="all">Estado: Todos</option>
									<option value="active">Solo activos</option>
									<option value="inactive">Solo inactivos</option>
								</select>
							</div>

							<div>
								<label htmlFor="catalogo-filter-orden" className="sr-only">
									Ordenar
								</label>
								<select
									id="catalogo-filter-orden"
									value={ordering}
									onChange={(event) => {
										setOrdering(event.target.value);
										setPage(1);
									}}
									className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
								>
									<option value="orden,codigo">Orden: campo orden</option>
									<option value="nombre">Orden: nombre (A-Z)</option>
									<option value="-nombre">Orden: nombre (Z-A)</option>
									<option value="codigo">Orden: código</option>
								</select>
							</div>
						</div>
					</Card>

					{itemsQuery.isLoading ? (
						<Card className="space-y-3">
							<Skeleton className="h-10 w-full" />
							<Skeleton className="h-12 w-full" />
							<Skeleton className="h-12 w-full" />
							<Skeleton className="h-12 w-full" />
						</Card>
					) : itemsQuery.isError ? (
						<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
							<AlertTitle>No pudimos cargar el catálogo</AlertTitle>
							<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
								<span>
									{isDataError(itemsQuery.error)
										? itemsQuery.error.detail
										: "Ocurrió un error al consultar los valores del catálogo."}
								</span>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={() => void itemsQuery.refetch()}
								>
									Reintentar
								</Button>
							</AlertDescription>
						</Alert>
					) : items.length === 0 ? (
						<Card className="flex flex-col items-center justify-center py-12 text-center">
							<Database className="text-muted-foreground mb-3 size-10" aria-hidden="true" />
							<h3 className="text-base font-semibold">Sin valores en este catálogo</h3>
							<p className="text-muted-foreground mt-1 max-w-md text-sm">
								{hasActiveFilters
									? "Ningún valor coincide con la búsqueda o el filtro de estado."
									: "Aún no hay valores registrados para este catálogo."}
							</p>
							{hasActiveFilters && (
								<Button
									type="button"
									variant="outline"
									className="mt-4"
									onClick={() => {
										setSearch("");
										setActivoFilter("all");
										setPage(1);
									}}
								>
									Limpiar filtros
								</Button>
							)}
						</Card>
					) : (
						<Card padding="none">
							<div className="overflow-x-auto">
								<table className="w-full text-left text-sm">
									<thead className="bg-muted/40 border-b text-xs uppercase">
										<tr>
											<th className="px-4 py-2.5 font-semibold">Orden</th>
											<th className="px-4 py-2.5 font-semibold">Código</th>
											<th className="px-4 py-2.5 font-semibold">Nombre</th>
											<th className="px-4 py-2.5 font-semibold">Metadatos</th>
											<th className="px-4 py-2.5 font-semibold">Estado</th>
											{canWrite && (
												<th className="px-4 py-2.5 text-right font-semibold">Acciones</th>
											)}
										</tr>
									</thead>
									<tbody className="divide-y">
										{items.map((item) => {
											const metadata = metadataEntries(item.metadata);
											const isActive = item.activo !== false;
											return (
												<tr key={item.codigo} className="hover:bg-muted/20 align-top">
													<td className="text-muted-foreground px-4 py-3 text-xs whitespace-nowrap">
														{item.orden ?? "—"}
													</td>
													<td className="px-4 py-3 whitespace-nowrap">
														<Badge variant="outline" className="font-mono text-xs">
															{item.codigo}
														</Badge>
													</td>
													<td className="px-4 py-3">
														<p className="font-medium">{item.nombre}</p>
														{item.descripcion && (
															<p className="text-muted-foreground text-xs">{item.descripcion}</p>
														)}
													</td>
													<td className="px-4 py-3">
														{metadata.length === 0 ? (
															<span className="text-muted-foreground text-xs">—</span>
														) : (
															<div className="flex max-w-xs flex-wrap gap-1.5">
																{metadata.map(([key, value]) => (
																	<Badge
																		key={key}
																		variant="secondary"
																		className="font-mono text-xs"
																	>
																		{key}: {value}
																	</Badge>
																))}
															</div>
														)}
													</td>
													<td className="px-4 py-3 whitespace-nowrap">
														<Badge variant={isActive ? "success" : "secondary"}>
															{isActive ? "Activo" : "Inactivo"}
														</Badge>
													</td>
													{canWrite && (
														<td className="px-4 py-3 text-right whitespace-nowrap">
															<div className="flex justify-end gap-1">
																<Button
																	type="button"
																	variant="ghost"
																	size="sm"
																	aria-label={`Editar ${item.codigo}`}
																	onClick={() => openEdit(item)}
																>
																	<Pencil className="size-4" aria-hidden="true" />
																</Button>
																<Button
																	type="button"
																	variant="ghost"
																	size="sm"
																	aria-label={
																		isActive
																			? `Desactivar ${item.codigo}`
																			: `Reactivar ${item.codigo}`
																	}
																	disabled={toggleMutation.isPending}
																	onClick={() => requestToggle(item)}
																>
																	{isActive ? (
																		<Power className="size-4" aria-hidden="true" />
																	) : (
																		<RotateCcw className="size-4" aria-hidden="true" />
																	)}
																</Button>
															</div>
														</td>
													)}
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>

							{totalPages > 1 && (
								<div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs">
									<p className="text-muted-foreground">
										Mostrando {items.length} de {total} valores (página {page} de {totalPages}).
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
							)}
						</Card>
					)}

					<CatalogAuditPanel entries={auditQuery.data ?? []} loading={auditQuery.isLoading} />
				</div>
			</div>

			<CatalogItemFormDialog
				open={formOpen}
				onOpenChange={setFormOpen}
				catalogo={selected}
				actor={actor}
				item={editingItem}
				onSuccess={(message) => setFeedback(message)}
			/>

			<Dialog
				open={Boolean(pendingToggle)}
				onOpenChange={(open) => {
					if (!open) {
						setPendingToggle(null);
					}
				}}
			>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Desactivar valor del catálogo</DialogTitle>
						<DialogDescription>
							El valor <code>{pendingToggle?.item.codigo}</code> dejará de estar disponible en
							formularios y filtros, pero no se elimina y puede reactivarse luego (RN-118).
						</DialogDescription>
					</DialogHeader>
					<DialogFooter className="gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => setPendingToggle(null)}
							disabled={toggleMutation.isPending}
						>
							Cancelar
						</Button>
						<Button
							type="button"
							variant="destructive"
							onClick={() => void handleToggle()}
							disabled={toggleMutation.isPending}
						>
							{toggleMutation.isPending ? "Desactivando..." : "Desactivar"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</section>
	);
}
