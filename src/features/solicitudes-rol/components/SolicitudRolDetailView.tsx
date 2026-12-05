"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	AlertCircle,
	ArrowLeft,
	BadgeCheck,
	CheckCircle2,
	Clock,
	FileSearch,
	PlayCircle,
	ShieldX,
	UserRound,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	buttonVariants,
	Card,
	CardBody,
	CardHeader,
	CardTitle,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Label,
	Skeleton,
	Textarea,
} from "@/components/ui";
import { ErrorState, type ErrorStateStatus, PageHeader } from "@/features/workspace";
import { isDataError, normalizeDataError } from "@/lib/data";

import { ESTADOS_SOLICITUD_ROL } from "../const/estados";
import {
	useMarkSolicitudRolInProgress,
	useResolveSolicitudRol,
	useSolicitudRolDetail,
} from "../hooks/useSolicitudesRol";
import {
	type ResolveSolicitudRolFormInput,
	type ResolveSolicitudRolFormValues,
	resolveSolicitudRolSchema,
} from "../schemas";
import type { DecisionSolicitudRol, SolicitudRolActor } from "../types";

import { EstadoSolicitudRolBadge } from "./EstadoSolicitudRolBadge";

function formatDate(iso: string | null): string {
	if (!iso) {
		return "—";
	}
	const parsed = new Date(iso);
	if (Number.isNaN(parsed.getTime())) {
		return iso;
	}
	return new Intl.DateTimeFormat("es-CU", {
		day: "2-digit",
		month: "long",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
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

function DetailSkeleton() {
	return (
		<div className="space-y-4" aria-busy="true" aria-label="Cargando solicitud">
			<Skeleton className="h-8 w-64" />
			<Skeleton className="h-4 w-96" />
			<div className="grid gap-4 lg:grid-cols-3">
				<Card className="space-y-3 lg:col-span-2">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-24 w-full" />
				</Card>
				<Card className="space-y-3">
					<Skeleton className="h-5 w-40" />
					<Skeleton className="h-20 w-full" />
				</Card>
			</div>
		</div>
	);
}

interface SolicitudRolDetailViewProps {
	actor: SolicitudRolActor | null;
	solicitudId: string;
	isReadOnly?: boolean;
}

export function SolicitudRolDetailView({
	actor,
	solicitudId,
	isReadOnly = false,
}: SolicitudRolDetailViewProps) {
	const detailQuery = useSolicitudRolDetail(actor, solicitudId);
	const markInProgress = useMarkSolicitudRolInProgress(actor);
	const resolveMutation = useResolveSolicitudRol(actor);

	const [decision, setDecision] = useState<DecisionSolicitudRol>("aprobar");
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
		null
	);

	const {
		register,
		getValues,
		setValue,
		trigger,
		reset,
		formState: { errors },
	} = useForm<ResolveSolicitudRolFormInput, unknown, ResolveSolicitudRolFormValues>({
		resolver: zodResolver(resolveSolicitudRolSchema),
		defaultValues: { decision: "aprobar", observaciones: "" },
	});

	const solicitud = detailQuery.data;
	const canReview =
		!isReadOnly && (actor?.rol_efectivo === "DIR-E" || actor?.rol_efectivo === "ADM-S");
	const isResolved = solicitud?.estado === "APROBADA" || solicitud?.estado === "RECHAZADA";

	async function handleTake() {
		if (!solicitud) {
			return;
		}
		setFeedback(null);
		try {
			await markInProgress.mutateAsync(solicitud.solicitud_rol_id);
			setFeedback({ type: "success", message: "Solicitud marcada en proceso." });
		} catch (error) {
			setFeedback({
				type: "error",
				message: isDataError(error) ? error.detail : "No se pudo marcar la solicitud en proceso.",
			});
		}
	}

	function openDecision(next: DecisionSolicitudRol) {
		setDecision(next);
		setValue("decision", next);
		setConfirmOpen(true);
	}

	async function handleConfirmDecision() {
		if (!solicitud) {
			return;
		}
		setValue("decision", decision);
		const valid = await trigger();
		if (!valid) {
			return;
		}
		const values = getValues();
		setFeedback(null);
		try {
			await resolveMutation.mutateAsync({
				id: solicitud.solicitud_rol_id,
				payload: {
					decision,
					observaciones: values.observaciones?.trim() || null,
				},
			});
			setConfirmOpen(false);
			reset({ decision: "aprobar", observaciones: "" });
			setFeedback({
				type: "success",
				message:
					decision === "aprobar"
						? "Solicitud aprobada. El rol INV-E se asignó y se notificó al solicitante."
						: "Solicitud rechazada. Se notificó al solicitante con las observaciones.",
			});
		} catch (error) {
			setConfirmOpen(false);
			setFeedback({
				type: "error",
				message: isDataError(error) ? error.detail : "No se pudo resolver la solicitud.",
			});
		}
	}

	if (!actor || detailQuery.isLoading) {
		return <DetailSkeleton />;
	}

	if (detailQuery.isError) {
		const normalized = normalizeDataError(detailQuery.error);
		return (
			<div className="space-y-4">
				<Link
					href="/panel/solicitudes-rol"
					className={buttonVariants({ variant: "outline", size: "sm" })}
				>
					<ArrowLeft className="mr-1 size-4" aria-hidden="true" />
					Volver a solicitudes
				</Link>
				<ErrorState
					status={toErrorStateStatus(normalized.status)}
					title="No pudimos cargar la solicitud"
					detail={normalized.detail}
					code={normalized.code}
					onRetry={() => void detailQuery.refetch()}
					homeHref="/panel/solicitudes-rol"
					homeLabel="Volver a solicitudes"
				/>
			</div>
		);
	}

	if (!solicitud) {
		return (
			<ErrorState
				status={404}
				title="Solicitud no encontrada"
				detail={`La solicitud "${solicitudId}" no existe.`}
				homeHref="/panel/solicitudes-rol"
				homeLabel="Volver a solicitudes"
			/>
		);
	}

	const busy = markInProgress.isPending || resolveMutation.isPending;

	return (
		<section aria-label="Resolución de solicitud de rol INV-E" className="space-y-6">
			<div>
				<Link
					href="/panel/solicitudes-rol"
					className={buttonVariants({ variant: "ghost", size: "sm" })}
				>
					<ArrowLeft className="mr-1 size-4" aria-hidden="true" />
					Volver a solicitudes
				</Link>
			</div>

			<PageHeader
				title={`Solicitud ${solicitud.solicitud_rol_id}`}
				description="Revisa los datos de acreditación y emite una resolución trazable."
				actions={<EstadoSolicitudRolBadge estado={solicitud.estado} />}
				meta={
					<>
						<span className="inline-flex items-center gap-1">
							<Clock className="size-3.5" aria-hidden="true" />
							Enviada el {formatDate(solicitud.fecha_solicitud)}
						</span>
						<span className="inline-flex items-center gap-1">
							<UserRound className="size-3.5" aria-hidden="true" />
							{solicitud.revisor_nombre ?? "Sin revisor asignado"}
						</span>
					</>
				}
			/>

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

			{isReadOnly && (
				<Alert variant="info" icon={<FileSearch className="size-4" />}>
					<AlertTitle>Modo de solo lectura</AlertTitle>
					<AlertDescription>
						El rol de simulación SIS-O puede consultar la solicitud, pero no resolverla.
					</AlertDescription>
				</Alert>
			)}

			<div className="grid gap-6 lg:grid-cols-3">
				<div className="space-y-6 lg:col-span-2">
					<Card padding="none">
						<CardHeader>
							<CardTitle className="text-lg">Solicitante</CardTitle>
						</CardHeader>
						<CardBody className="grid gap-4 text-sm sm:grid-cols-2">
							<div>
								<p className="text-muted-foreground text-xs font-semibold uppercase">Nombre</p>
								<p className="mt-1 font-medium">
									{`${solicitud.nombres} ${solicitud.apellidos}`.trim() || solicitud.nombre_usuario}
								</p>
								<p className="text-muted-foreground text-xs">@{solicitud.nombre_usuario}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs font-semibold uppercase">Correo</p>
								<p className="mt-1">{solicitud.correo_electronico}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs font-semibold uppercase">
									Rol solicitante
								</p>
								<Badge variant="outline" className="mt-1 font-mono">
									{solicitud.rol_solicitante}
								</Badge>
							</div>
						</CardBody>
					</Card>

					<Card padding="none">
						<CardHeader>
							<CardTitle className="text-lg">Datos académicos y profesionales</CardTitle>
						</CardHeader>
						<CardBody className="grid gap-4 text-sm sm:grid-cols-2">
							<div>
								<p className="text-muted-foreground text-xs font-semibold uppercase">Institución</p>
								<p className="mt-1">{solicitud.institucion}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs font-semibold uppercase">
									Grado académico
								</p>
								<p className="mt-1">{solicitud.grado_academico}</p>
							</div>
							<div className="sm:col-span-2">
								<p className="text-muted-foreground text-xs font-semibold uppercase">
									Área de interés
								</p>
								<p className="mt-1">{solicitud.area_interes}</p>
							</div>
						</CardBody>
					</Card>

					<Card padding="none">
						<CardHeader>
							<CardTitle className="text-lg">Motivación</CardTitle>
						</CardHeader>
						<CardBody>
							<p className="text-sm leading-relaxed">{solicitud.motivacion}</p>
						</CardBody>
					</Card>

					<Card padding="none">
						<CardHeader>
							<CardTitle className="text-lg">Historial</CardTitle>
						</CardHeader>
						<CardBody>
							<ol className="border-l pl-4">
								{solicitud.historial.map((entry) => (
									<li
										key={entry.historial_solicitud_rol_id}
										className="relative pb-4 text-sm last:pb-0"
									>
										<span className="bg-primary absolute top-1.5 -left-[1.32rem] size-2.5 rounded-full" />
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-medium">
												{ESTADOS_SOLICITUD_ROL[entry.estado_nuevo].label}
											</p>
											<Badge variant="outline" size="xs" className="font-mono">
												{entry.actor_rol}
											</Badge>
										</div>
										<p className="text-muted-foreground text-xs">{entry.motivo}</p>
										<p className="text-muted-foreground text-xs">{formatDate(entry.fecha)}</p>
									</li>
								))}
							</ol>
						</CardBody>
					</Card>
				</div>

				<aside className="space-y-4">
					<Card padding="none">
						<CardHeader>
							<CardTitle className="text-lg">Resolución</CardTitle>
						</CardHeader>
						<CardBody className="space-y-4">
							{isResolved ? (
								<Alert
									variant={solicitud.estado === "APROBADA" ? "success" : "destructive"}
									icon={
										solicitud.estado === "APROBADA" ? (
											<BadgeCheck className="size-4" />
										) : (
											<ShieldX className="size-4" />
										)
									}
								>
									<AlertTitle>{ESTADOS_SOLICITUD_ROL[solicitud.estado].label}</AlertTitle>
									<AlertDescription>
										{formatDate(solicitud.fecha_revision ?? solicitud.fecha_actualizacion)}
										{solicitud.observaciones ? ` · ${solicitud.observaciones}` : ""}
									</AlertDescription>
								</Alert>
							) : !canReview ? (
								<Alert variant="info" icon={<FileSearch className="size-4" />}>
									<AlertTitle>Sin acciones disponibles</AlertTitle>
									<AlertDescription>
										Tu rol actual no puede resolver esta solicitud.
									</AlertDescription>
								</Alert>
							) : (
								<>
									{solicitud.estado === "PENDIENTE" && (
										<Button
											type="button"
											variant="outline"
											className="w-full"
											onClick={() => void handleTake()}
											disabled={busy}
										>
											<PlayCircle className="mr-2 size-4" aria-hidden="true" />
											{markInProgress.isPending ? "Marcando..." : "Marcar en proceso"}
										</Button>
									)}

									<div className="space-y-1.5">
										<Label htmlFor="solicitud-rol-observaciones">Observaciones</Label>
										<Textarea
											id="solicitud-rol-observaciones"
											rows={4}
											className="p-3"
											placeholder="Obligatorias para rechazar (mínimo 10 caracteres)."
											{...register("observaciones")}
											disabled={busy}
											variant={errors.observaciones ? "error" : "default"}
											aria-invalid={Boolean(errors.observaciones)}
										/>
										{errors.observaciones && (
											<p role="alert" className="text-destructive text-xs">
												{errors.observaciones.message}
											</p>
										)}
									</div>

									<div className="grid gap-2">
										<Button type="button" onClick={() => openDecision("aprobar")} disabled={busy}>
											<BadgeCheck className="mr-2 size-4" aria-hidden="true" />
											Aprobar y asignar INV-E
										</Button>
										<Button
											type="button"
											variant="destructive"
											onClick={() => openDecision("rechazar")}
											disabled={busy}
										>
											<ShieldX className="mr-2 size-4" aria-hidden="true" />
											Rechazar solicitud
										</Button>
									</div>
								</>
							)}
						</CardBody>
					</Card>
				</aside>
			</div>

			<Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>
							{decision === "aprobar" ? "Aprobar solicitud" : "Rechazar solicitud"}
						</DialogTitle>
						<DialogDescription>
							{decision === "aprobar"
								? `Se asignará el rol INV-E a ${solicitud.nombre_usuario} y se enviará una notificación al solicitante.`
								: `Se rechazará la solicitud ${solicitud.solicitud_rol_id}. Las observaciones registradas se enviarán al solicitante.`}
						</DialogDescription>
					</DialogHeader>
					{errors.observaciones && (
						<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
							<AlertDescription>{errors.observaciones.message}</AlertDescription>
						</Alert>
					)}
					<DialogFooter className="mt-4 gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => setConfirmOpen(false)}
							disabled={busy}
						>
							Cancelar
						</Button>
						<Button
							type="button"
							variant={decision === "aprobar" ? "default" : "destructive"}
							onClick={() => void handleConfirmDecision()}
							disabled={busy}
						>
							{resolveMutation.isPending
								? "Procesando..."
								: decision === "aprobar"
									? "Confirmar aprobación"
									: "Confirmar rechazo"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</section>
	);
}
