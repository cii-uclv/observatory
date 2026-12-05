"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	BadgeCheck,
	CheckCircle2,
	CircleAlert,
	FlaskConical,
	Info,
	RotateCcw,
	Send,
	ShieldAlert,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	Card,
	CardBody,
	CardHeader,
	CardTitle,
	Input,
	Label,
	Select,
	SelectItem,
	Skeleton,
	Textarea,
} from "@/components/ui";
import { ErrorState, type ErrorStateStatus } from "@/features/workspace";
import { isDataError, normalizeDataError } from "@/lib/data";

import { ESTADOS_SOLICITUD_ROL } from "../const/estados";
import { useCreateSolicitudRol, useMySolicitudRol } from "../hooks/useSolicitudesRol";
import {
	AREAS_INTERES,
	type CreateSolicitudRolFormInput,
	type CreateSolicitudRolFormValues,
	createSolicitudRolSchema,
	GRADOS_ACADEMICOS,
} from "../schemas";
import type { SolicitudRolActor, SolicitudRolDetail } from "../types";

import { EstadoSolicitudRolBadge } from "./EstadoSolicitudRolBadge";

const DEFAULT_VALUES: CreateSolicitudRolFormInput = {
	institucion: "",
	grado_academico: "",
	area_interes: "",
	motivacion: "",
	truthfulness: false,
};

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

function RequestSkeleton() {
	return (
		<div className="grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label="Cargando solicitud">
			<Card className="lg:col-span-2" padding="none">
				<CardHeader>
					<Skeleton className="h-6 w-56" />
				</CardHeader>
				<CardBody className="space-y-4">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-24 w-full" />
				</CardBody>
			</Card>
			<Card padding="md" className="space-y-3">
				<Skeleton className="h-5 w-36" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-3/4" />
			</Card>
		</div>
	);
}

function StatusCard({ request, onRetry }: { request: SolicitudRolDetail; onRetry: () => void }) {
	const meta = ESTADOS_SOLICITUD_ROL[request.estado];
	const isRejected = request.estado === "RECHAZADA";

	return (
		<Card padding="none">
			<CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-center gap-3">
					<span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
						{request.estado === "APROBADA" ? (
							<BadgeCheck className="size-5" aria-hidden="true" />
						) : isRejected ? (
							<ShieldAlert className="size-5" aria-hidden="true" />
						) : (
							<FlaskConical className="size-5" aria-hidden="true" />
						)}
					</span>
					<div>
						<CardTitle className="text-xl">Estado de tu solicitud INV-E</CardTitle>
						<p className="text-muted-foreground text-xs">
							{request.solicitud_rol_id} · Enviada el {formatDate(request.fecha_solicitud)}
						</p>
					</div>
				</div>
				<EstadoSolicitudRolBadge estado={request.estado} />
			</CardHeader>

			<CardBody className="space-y-5">
				<Alert
					variant={isRejected ? "destructive" : request.estado === "APROBADA" ? "success" : "info"}
					icon={<Info className="size-4" />}
				>
					<AlertTitle>{meta.label}</AlertTitle>
					<AlertDescription>{meta.description}</AlertDescription>
				</Alert>

				<dl className="grid gap-4 text-sm sm:grid-cols-2">
					<div>
						<dt className="text-muted-foreground text-xs font-semibold uppercase">Institución</dt>
						<dd className="mt-1">{request.institucion}</dd>
					</div>
					<div>
						<dt className="text-muted-foreground text-xs font-semibold uppercase">
							Grado académico
						</dt>
						<dd className="mt-1">{request.grado_academico}</dd>
					</div>
					<div>
						<dt className="text-muted-foreground text-xs font-semibold uppercase">
							Área de interés
						</dt>
						<dd className="mt-1">{request.area_interes}</dd>
					</div>
					<div>
						<dt className="text-muted-foreground text-xs font-semibold uppercase">Revisor</dt>
						<dd className="mt-1">
							{request.revisor_nombre ?? "Pendiente de asignación"}
							{request.revisor_rol ? (
								<Badge variant="outline" size="xs" className="ml-2 font-mono">
									{request.revisor_rol}
								</Badge>
							) : null}
						</dd>
					</div>
					<div className="sm:col-span-2">
						<dt className="text-muted-foreground text-xs font-semibold uppercase">Motivación</dt>
						<dd className="mt-1 leading-relaxed">{request.motivacion}</dd>
					</div>
				</dl>

				{request.observaciones && (
					<Alert
						variant={isRejected ? "destructive" : "default"}
						icon={<Info className="size-4" />}
					>
						<AlertTitle>Observaciones de la resolución</AlertTitle>
						<AlertDescription>{request.observaciones}</AlertDescription>
					</Alert>
				)}

				<div>
					<h3 className="text-sm font-semibold">Historial</h3>
					<ol className="mt-3 space-y-3 border-l pl-4">
						{request.historial.map((entry) => (
							<li key={entry.historial_solicitud_rol_id} className="relative text-sm">
								<span className="bg-primary absolute top-1.5 -left-[1.32rem] size-2.5 rounded-full" />
								<p className="font-medium">
									{ESTADOS_SOLICITUD_ROL[entry.estado_nuevo].label}
									<Badge variant="outline" size="xs" className="ml-2 font-mono">
										{entry.actor_rol}
									</Badge>
								</p>
								<p className="text-muted-foreground text-xs">{entry.motivo}</p>
								<p className="text-muted-foreground text-xs">{formatDate(entry.fecha)}</p>
							</li>
						))}
					</ol>
				</div>

				{isRejected && (
					<div className="flex justify-end">
						<Button type="button" onClick={onRetry}>
							<RotateCcw className="mr-2 size-4" aria-hidden="true" />
							Enviar nueva solicitud
						</Button>
					</div>
				)}
			</CardBody>
		</Card>
	);
}

interface RequestFormProps {
	actor: SolicitudRolActor;
	previous?: SolicitudRolDetail | null;
	onCancel?: () => void;
}

function RequestForm({ actor, previous, onCancel }: RequestFormProps) {
	const mutation = useCreateSolicitudRol(actor);
	const [success, setSuccess] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		reset,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<CreateSolicitudRolFormInput, unknown, CreateSolicitudRolFormValues>({
		resolver: zodResolver(createSolicitudRolSchema),
		defaultValues: previous
			? {
					institucion: previous.institucion,
					grado_academico: previous.grado_academico,
					area_interes: previous.area_interes,
					motivacion: previous.motivacion,
					truthfulness: false,
				}
			: DEFAULT_VALUES,
	});

	const onSubmit = async (values: CreateSolicitudRolFormValues) => {
		setSubmitError(null);
		setSuccess(false);
		try {
			await mutation.mutateAsync(values);
			setSuccess(true);
			reset(DEFAULT_VALUES);
		} catch (error) {
			const normalized = normalizeDataError(error);
			setSubmitError(normalized.detail);
			if (isDataError(error) && error.hasFieldErrors()) {
				for (const [field, messages] of Object.entries(error.fields)) {
					const first = messages[0];
					if (
						first &&
						(field === "institucion" ||
							field === "grado_academico" ||
							field === "area_interes" ||
							field === "motivacion")
					) {
						setError(field, { type: "server", message: first });
					}
				}
			}
		}
	};

	const busy = isSubmitting || mutation.isPending;

	return (
		<div className="grid gap-6 lg:grid-cols-3">
			<Card className="lg:col-span-2" padding="none">
				<CardHeader>
					<CardTitle className="text-xl">Datos de la acreditación</CardTitle>
					<p className="text-muted-foreground text-sm">
						Completa tu información para que Dirección Estratégica revise tu perfil de investigador
						externo.
					</p>
				</CardHeader>
				<CardBody>
					{success && (
						<Alert variant="success" icon={<CheckCircle2 className="size-4" />} className="mb-5">
							<AlertTitle>Solicitud registrada</AlertTitle>
							<AlertDescription>
								Tu solicitud quedó pendiente de revisión. Puedes consultar su estado en esta misma
								pantalla.
							</AlertDescription>
						</Alert>
					)}

					{submitError && (
						<Alert variant="destructive" icon={<CircleAlert className="size-4" />} className="mb-5">
							<AlertTitle>No se pudo enviar la solicitud</AlertTitle>
							<AlertDescription>{submitError}</AlertDescription>
						</Alert>
					)}

					<form
						onSubmit={handleSubmit(onSubmit)}
						noValidate
						aria-label="Formulario de solicitud de acreditación INV-E"
						className="space-y-5"
					>
						<div className="border-border bg-background-alt/60 border p-4">
							<p className="text-muted-foreground text-[0.7rem] font-semibold tracking-[0.14em] uppercase">
								Solicitante
							</p>
							<p className="text-foreground mt-1 text-sm font-semibold">
								{`${actor.nombres} ${actor.apellidos}`.trim() || actor.nombre_usuario}
							</p>
							<p className="text-muted-foreground text-xs">{actor.correo_electronico}</p>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="solicitud-rol-institucion">Institución</Label>
							<Input
								id="solicitud-rol-institucion"
								placeholder="Universidad, centro de investigación u organismo"
								{...register("institucion")}
								disabled={busy}
								variant={errors.institucion ? "error" : "default"}
								aria-invalid={Boolean(errors.institucion)}
								aria-describedby={
									errors.institucion ? "solicitud-rol-institucion-error" : undefined
								}
							/>
							{errors.institucion && (
								<p
									id="solicitud-rol-institucion-error"
									role="alert"
									className="text-destructive text-xs"
								>
									{errors.institucion.message}
								</p>
							)}
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<div className="space-y-1.5">
								<Label htmlFor="solicitud-rol-grado">Grado académico</Label>
								<Select
									id="solicitud-rol-grado"
									{...register("grado_academico")}
									disabled={busy}
									variant={errors.grado_academico ? "error" : "default"}
									aria-invalid={Boolean(errors.grado_academico)}
									aria-describedby={
										errors.grado_academico ? "solicitud-rol-grado-error" : undefined
									}
								>
									<SelectItem value="">Selecciona una opción</SelectItem>
									{GRADOS_ACADEMICOS.map((grado) => (
										<SelectItem key={grado} value={grado}>
											{grado}
										</SelectItem>
									))}
								</Select>
								{errors.grado_academico && (
									<p
										id="solicitud-rol-grado-error"
										role="alert"
										className="text-destructive text-xs"
									>
										{errors.grado_academico.message}
									</p>
								)}
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="solicitud-rol-area">Área de interés</Label>
								<Select
									id="solicitud-rol-area"
									{...register("area_interes")}
									disabled={busy}
									variant={errors.area_interes ? "error" : "default"}
									aria-invalid={Boolean(errors.area_interes)}
									aria-describedby={errors.area_interes ? "solicitud-rol-area-error" : undefined}
								>
									<SelectItem value="">Selecciona una opción</SelectItem>
									{AREAS_INTERES.map((area) => (
										<SelectItem key={area} value={area}>
											{area}
										</SelectItem>
									))}
								</Select>
								{errors.area_interes && (
									<p
										id="solicitud-rol-area-error"
										role="alert"
										className="text-destructive text-xs"
									>
										{errors.area_interes.message}
									</p>
								)}
							</div>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="solicitud-rol-motivacion">Motivación</Label>
							<Textarea
								id="solicitud-rol-motivacion"
								rows={5}
								placeholder="¿Qué fuentes o líneas de investigación te interesa seguir?"
								{...register("motivacion")}
								disabled={busy}
								variant={errors.motivacion ? "error" : "default"}
								aria-invalid={Boolean(errors.motivacion)}
								aria-describedby={errors.motivacion ? "solicitud-rol-motivacion-error" : undefined}
							/>
							{errors.motivacion && (
								<p
									id="solicitud-rol-motivacion-error"
									role="alert"
									className="text-destructive text-xs"
								>
									{errors.motivacion.message}
								</p>
							)}
						</div>

						<div className="flex items-start gap-3">
							<input
								id="solicitud-rol-truthfulness"
								type="checkbox"
								className="border-input text-primary focus-visible:ring-ring mt-0.5 size-4 rounded border focus-visible:ring-2 focus-visible:outline-none"
								aria-invalid={Boolean(errors.truthfulness)}
								aria-describedby={
									errors.truthfulness ? "solicitud-rol-truthfulness-error" : undefined
								}
								disabled={busy}
								{...register("truthfulness")}
							/>
							<div>
								<Label htmlFor="solicitud-rol-truthfulness" className="font-normal">
									Declaro que la información proporcionada es veraz.
								</Label>
								{errors.truthfulness && (
									<p
										id="solicitud-rol-truthfulness-error"
										role="alert"
										className="text-destructive mt-1 text-xs"
									>
										{errors.truthfulness.message}
									</p>
								)}
							</div>
						</div>

						<div className="flex flex-wrap items-center justify-end gap-2 pt-2">
							{onCancel && (
								<Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
									Cancelar
								</Button>
							)}
							<Button type="submit" disabled={busy} aria-busy={busy}>
								{busy ? "Enviando..." : "Enviar solicitud"}
								{!busy && <Send className="ml-2 size-4" aria-hidden="true" />}
							</Button>
						</div>
					</form>
				</CardBody>
			</Card>

			<aside className="space-y-4">
				<Card padding="md" className="space-y-3">
					<div className="flex items-center gap-2">
						<FlaskConical className="text-primary size-5" aria-hidden="true" />
						<h2 className="text-base font-semibold">Requisitos</h2>
					</div>
					<ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
						<li>No tener ya el rol Investigador Externo (INV-E).</li>
						<li>Indicar institución, grado académico y área de interés.</li>
						<li>Explicar la motivación de la solicitud.</li>
					</ul>
				</Card>

				<Card padding="md" className="space-y-2">
					<div className="flex items-center gap-2">
						<Info className="text-info size-5" aria-hidden="true" />
						<h2 className="text-base font-semibold">Tiempos</h2>
					</div>
					<p className="text-muted-foreground text-sm">
						Dirección Estratégica revisa las solicitudes pendientes. La resolución genera una
						notificación en tu cuenta y el rol se asigna automáticamente al aprobarse.
					</p>
				</Card>
			</aside>
		</div>
	);
}

interface SolicitudRolFormProps {
	actor: SolicitudRolActor | null;
	isReadOnly?: boolean;
}

export function SolicitudRolForm({ actor, isReadOnly = false }: SolicitudRolFormProps) {
	const { data, isLoading, isError, error, refetch } = useMySolicitudRol(actor);
	const [retrying, setRetrying] = useState(false);

	if (!actor || isLoading) {
		return <RequestSkeleton />;
	}

	if (isError) {
		const normalized = normalizeDataError(error);
		return (
			<ErrorState
				status={toErrorStateStatus(normalized.status)}
				title="No se pudo cargar tu solicitud"
				detail={normalized.detail}
				code={normalized.code}
				onRetry={() => void refetch()}
			/>
		);
	}

	if (isReadOnly) {
		return (
			<Alert variant="info" icon={<Info className="size-4" />}>
				<AlertTitle>Modo de solo lectura</AlertTitle>
				<AlertDescription>
					El rol de simulación SIS-O permite consultar, pero no registrar solicitudes de rol.
				</AlertDescription>
			</Alert>
		);
	}

	if (actor.rol_efectivo === "INV-E" || data?.estado === "APROBADA") {
		return (
			<Card className="flex flex-col items-start gap-3 p-6">
				<Badge variant="success" size="sm" className="gap-1">
					<BadgeCheck className="size-4" aria-hidden="true" />
					Ya eres Investigador Externo
				</Badge>
				<h2 className="text-xl font-semibold">Tu acreditación INV-E está activa</h2>
				<p className="text-muted-foreground max-w-xl text-sm">
					La cuenta tiene acceso a las funciones de Investigador Externo. No es necesario enviar una
					nueva solicitud.
				</p>
				{data?.fecha_aprobacion && (
					<p className="text-muted-foreground text-xs">
						Aprobada el {formatDate(data.fecha_aprobacion)}.
					</p>
				)}
			</Card>
		);
	}

	if (data && !retrying) {
		return <StatusCard request={data} onRetry={() => setRetrying(true)} />;
	}

	return (
		<RequestForm
			actor={actor}
			previous={data}
			onCancel={data ? () => setRetrying(false) : undefined}
		/>
	);
}
