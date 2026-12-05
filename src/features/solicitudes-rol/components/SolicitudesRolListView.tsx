"use client";

import { useState } from "react";
import Link from "next/link";

import {
	AlertCircle,
	CheckCircle2,
	ChevronLeft,
	ChevronRight,
	ClipboardList,
	Clock,
	FileSearch,
	Search,
	ShieldCheck,
	UserCheck,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	Badge,
	Button,
	buttonVariants,
	Card,
	Input,
	Select,
	SelectItem,
	Skeleton,
} from "@/components/ui";
import {
	EmptyState,
	ErrorState,
	type ErrorStateStatus,
	KpiCard,
	PageHeader,
} from "@/features/workspace";
import { isDataError, normalizeDataError } from "@/lib/data";

import { ESTADO_SOLICITUD_ROL_OPTIONS } from "../const/estados";
import {
	useMarkSolicitudRolInProgress,
	useSolicitudesRolList,
	useSolicitudesRolResumen,
} from "../hooks/useSolicitudesRol";
import type { EstadoSolicitudRol, SolicitudRolActor } from "../types";

import { EstadoSolicitudRolBadge } from "./EstadoSolicitudRolBadge";

const PAGE_SIZE = 10;

function formatDate(iso: string): string {
	const parsed = new Date(iso);
	if (Number.isNaN(parsed.getTime())) {
		return iso;
	}
	return new Intl.DateTimeFormat("es-CU", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(parsed);
}

function toErrorStateStatus(status: number): ErrorStateStatus {
	if (
		status === 0 ||
		status === 401 ||
		status === 403 ||
		status === 404 ||
		status === 409 ||
		status === 422 ||
		status === 429 ||
		status === 500
	) {
		return status;
	}
	return 500;
}

interface SolicitudesRolListViewProps {
	actor: SolicitudRolActor | null;
	isReadOnly?: boolean;
}

export function SolicitudesRolListView({ actor, isReadOnly = false }: SolicitudesRolListViewProps) {
	const [search, setSearch] = useState("");
	const [estado, setEstado] = useState<EstadoSolicitudRol | "all">("all");
	const [institucion, setInstitucion] = useState("");
	const [page, setPage] = useState(1);
	const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
		null
	);

	const filters = {
		search: search.trim() || undefined,
		institucion: institucion.trim() || undefined,
		estado,
		page,
		page_size: PAGE_SIZE,
	};

	const listQuery = useSolicitudesRolList(actor, filters);
	const resumenQuery = useSolicitudesRolResumen(actor);
	const markInProgress = useMarkSolicitudRolInProgress(actor);

	const items = listQuery.data?.results ?? [];
	const total = listQuery.data?.count ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const hasFilters = Boolean(search.trim() || institucion.trim() || estado !== "all");
	const canReview =
		!isReadOnly && (actor?.rol_efectivo === "DIR-E" || actor?.rol_efectivo === "ADM-S");

	function resetPage() {
		setPage(1);
	}

	function clearFilters() {
		setSearch("");
		setInstitucion("");
		setEstado("all");
		setPage(1);
	}

	async function handleTake(id: string) {
		setFeedback(null);
		try {
			await markInProgress.mutateAsync(id);
			setFeedback({ type: "success", message: `Solicitud ${id} marcada en proceso.` });
		} catch (error) {
			setFeedback({
				type: "error",
				message: isDataError(error) ? error.detail : "No se pudo marcar la solicitud en proceso.",
			});
		}
	}

	const normalizedError = normalizeDataError(listQuery.error);

	return (
		<section aria-label="Solicitudes de rol INV-E" className="space-y-6">
			<PageHeader
				title="Solicitudes de rol INV-E"
				description="Revisa las solicitudes de acreditación de Investigador Externo y resuélvelas con trazabilidad."
				meta={
					<>
						<span className="inline-flex items-center gap-1">
							<ClipboardList className="size-3.5" aria-hidden="true" />
							{total} solicitudes
						</span>
						{isReadOnly && (
							<Badge variant="outline" size="sm">
								Solo lectura
							</Badge>
						)}
					</>
				}
			/>

			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<KpiCard
					label="Pendientes"
					value={resumenQuery.data?.pendientes ?? 0}
					icon={<Clock className="size-5" />}
					tone="warning"
				/>
				<KpiCard
					label="En proceso"
					value={resumenQuery.data?.en_proceso ?? 0}
					icon={<FileSearch className="size-5" />}
					tone="info"
				/>
				<KpiCard
					label="Aprobadas"
					value={resumenQuery.data?.aprobadas ?? 0}
					icon={<ShieldCheck className="size-5" />}
					tone="success"
				/>
				<KpiCard
					label="Rechazadas"
					value={resumenQuery.data?.rechazadas ?? 0}
					icon={<AlertCircle className="size-5" />}
					tone="destructive"
				/>
			</div>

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

			<Card>
				<div className="grid gap-3 md:grid-cols-4">
					<div className="relative md:col-span-2">
						<Search
							className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
							aria-hidden="true"
						/>
						<Input
							type="search"
							aria-label="Buscar solicitudes"
							placeholder="Buscar por solicitante, correo o institución..."
							className="pl-9"
							value={search}
							onChange={(event) => {
								setSearch(event.target.value);
								resetPage();
							}}
						/>
					</div>

					<div>
						<label htmlFor="solicitudes-rol-filter-estado" className="sr-only">
							Filtrar por estado
						</label>
						<Select
							id="solicitudes-rol-filter-estado"
							value={estado}
							onChange={(event) => {
								setEstado(event.target.value as EstadoSolicitudRol | "all");
								resetPage();
							}}
						>
							<SelectItem value="all">Estado: Todos</SelectItem>
							{ESTADO_SOLICITUD_ROL_OPTIONS.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</Select>
					</div>

					<div>
						<label htmlFor="solicitudes-rol-filter-institucion" className="sr-only">
							Filtrar por institución
						</label>
						<Input
							id="solicitudes-rol-filter-institucion"
							placeholder="Institución"
							value={institucion}
							onChange={(event) => {
								setInstitucion(event.target.value);
								resetPage();
							}}
						/>
					</div>
				</div>
			</Card>

			{listQuery.isLoading ? (
				<Card className="space-y-3" aria-busy="true" aria-label="Cargando solicitudes">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
				</Card>
			) : listQuery.isError ? (
				<ErrorState
					status={toErrorStateStatus(normalizedError.status)}
					title="No pudimos cargar las solicitudes"
					detail={normalizedError.detail}
					code={normalizedError.code}
					onRetry={() => void listQuery.refetch()}
				/>
			) : items.length === 0 ? (
				<EmptyState
					title="No hay solicitudes"
					description={
						hasFilters
							? "Ninguna solicitud coincide con los filtros aplicados."
							: "Aún no se han registrado solicitudes de acreditación INV-E."
					}
					icon={<ClipboardList className="size-10" />}
					action={
						hasFilters ? (
							<Button type="button" variant="outline" size="sm" onClick={clearFilters}>
								Limpiar filtros
							</Button>
						) : undefined
					}
				/>
			) : (
				<Card padding="none">
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead className="bg-muted/50 border-b text-xs uppercase">
								<tr>
									<th className="px-4 py-3 font-semibold">Solicitante</th>
									<th className="px-4 py-3 font-semibold">Institución</th>
									<th className="px-4 py-3 font-semibold">Área</th>
									<th className="px-4 py-3 font-semibold">Fecha</th>
									<th className="px-4 py-3 font-semibold">Estado</th>
									<th className="px-4 py-3 font-semibold">Revisor</th>
									<th className="px-4 py-3 text-right font-semibold">Acciones</th>
								</tr>
							</thead>
							<tbody className="divide-y">
								{items.map((solicitud) => {
									const puedeTomar =
										canReview && solicitud.estado === "PENDIENTE" && !markInProgress.isPending;
									return (
										<tr
											key={solicitud.solicitud_rol_id}
											className="hover:bg-muted/30 transition-colors"
										>
											<td className="px-4 py-3">
												<Link
													href={`/panel/solicitudes-rol/${encodeURIComponent(solicitud.solicitud_rol_id)}`}
													className="text-primary font-semibold hover:underline"
												>
													{`${solicitud.nombres} ${solicitud.apellidos}`.trim() ||
														solicitud.nombre_usuario}
												</Link>
												<p className="text-muted-foreground text-xs">
													{solicitud.correo_electronico}
												</p>
												<p className="text-muted-foreground font-mono text-xs">
													{solicitud.solicitud_rol_id}
												</p>
											</td>
											<td className="px-4 py-3">
												<p>{solicitud.institucion}</p>
												<p className="text-muted-foreground text-xs">{solicitud.grado_academico}</p>
											</td>
											<td className="px-4 py-3 text-xs">{solicitud.area_interes}</td>
											<td className="px-4 py-3 text-xs">{formatDate(solicitud.fecha_solicitud)}</td>
											<td className="px-4 py-3">
												<EstadoSolicitudRolBadge estado={solicitud.estado} />
											</td>
											<td className="px-4 py-3 text-xs">
												{solicitud.revisor_nombre ?? "Sin asignar"}
											</td>
											<td className="px-4 py-3">
												<div className="flex items-center justify-end gap-1.5">
													{puedeTomar && (
														<Button
															type="button"
															variant="ghost"
															size="sm"
															onClick={() => void handleTake(solicitud.solicitud_rol_id)}
														>
															<UserCheck className="mr-1 size-4" aria-hidden="true" />
															Tomar
														</Button>
													)}
													<Link
														href={`/panel/solicitudes-rol/${encodeURIComponent(solicitud.solicitud_rol_id)}`}
														className={buttonVariants({ variant: "outline", size: "sm" })}
													>
														Abrir
													</Link>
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
							Mostrando {items.length} de {total} solicitudes (página {page} de {totalPages}).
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
		</section>
	);
}
