"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	Bell,
	CheckCircle2,
	CircleAlert,
	Clock,
	Info,
	Mail,
	RotateCcw,
	Save,
	Sparkles,
	TriangleAlert,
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
	Separator,
	Skeleton,
} from "@/components/ui";
import { ErrorState, type ErrorStateStatus } from "@/features/workspace";
import { isDataError, normalizeDataError } from "@/lib/data";
import { cn } from "@/lib/utils";

import {
	DEFAULT_NOTIFICATION_PREFERENCES,
	DIA_SEMANA_OPTIONS,
	PREFERENCIA_NOTIFICACION_OPTIONS,
} from "../const/preferences";
import {
	useNotificationPreferences,
	useUpdateNotificationPreferences,
} from "../hooks/useNotificationPreferences";
import {
	type NotificationPreferencesFormInput,
	type NotificationPreferencesFormValues,
	notificationPreferencesSchema,
} from "../schemas/account";
import type { AccountActor, NotificationPreferences } from "../types";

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

function getDayLabel(day: string | null | undefined): string {
	return DIA_SEMANA_OPTIONS.find((option) => option.value === day)?.label ?? "Sin definir";
}

function getPreferenceLabel(pref: string | undefined): string {
	return (
		PREFERENCIA_NOTIFICACION_OPTIONS.find((option) => option.value === pref)?.label ?? "Sin definir"
	);
}

function PreferencesSkeleton() {
	return (
		<div className="grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label="Cargando preferencias">
			<Card className="lg:col-span-2" padding="md">
				<div className="space-y-4">
					<Skeleton className="h-6 w-56" />
					<Skeleton className="h-14 w-full" />
					<Skeleton className="h-24 w-full" />
				</div>
			</Card>
			<Card padding="md" className="space-y-3">
				<Skeleton className="h-5 w-40" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-3/4" />
			</Card>
		</div>
	);
}

interface PreferencesEditorProps {
	actor: AccountActor;
	preferences: NotificationPreferences;
	isReadOnly: boolean;
	savedBanner: boolean;
	onSaved: () => void;
}

function PreferencesEditor({
	actor,
	preferences,
	isReadOnly,
	savedBanner,
	onSaved,
}: PreferencesEditorProps) {
	const mutation = useUpdateNotificationPreferences(actor);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const {
		control,
		register,
		handleSubmit,
		reset,
		setValue,
		setError,
		formState: { errors, isDirty, isSubmitting },
	} = useForm<NotificationPreferencesFormInput, unknown, NotificationPreferencesFormValues>({
		resolver: zodResolver(notificationPreferencesSchema),
		defaultValues: {
			preferencia_notificacion: preferences.preferencia_notificacion,
			digest_dia_semana: preferences.digest_dia_semana,
			digest_hora: preferences.digest_hora ?? "",
			acepta_emails: preferences.acepta_emails,
		},
	});

	const aceptaEmails = useWatch({ control, name: "acepta_emails" });
	const preferencia = useWatch({ control, name: "preferencia_notificacion" });
	const digestDia = useWatch({ control, name: "digest_dia_semana" });
	const digestHora = useWatch({ control, name: "digest_hora" });

	useEffect(() => {
		if (!isDirty) {
			return;
		}

		const handleBeforeUnload = (event: BeforeUnloadEvent) => {
			event.preventDefault();
			event.returnValue = "";
		};

		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => window.removeEventListener("beforeunload", handleBeforeUnload);
	}, [isDirty]);

	const onSubmit = async (values: NotificationPreferencesFormValues) => {
		setSubmitError(null);

		try {
			await mutation.mutateAsync({
				preferencia_notificacion: values.preferencia_notificacion,
				digest_dia_semana: values.digest_dia_semana,
				digest_hora: values.digest_hora,
				acepta_emails: values.acepta_emails,
			});
			onSaved();
		} catch (error) {
			const normalized = normalizeDataError(error);
			setSubmitError(normalized.detail);

			if (isDataError(error) && error.hasFieldErrors()) {
				for (const [field, messages] of Object.entries(error.fields)) {
					const firstMessage = messages[0];
					if (
						firstMessage &&
						(field === "preferencia_notificacion" ||
							field === "digest_dia_semana" ||
							field === "digest_hora" ||
							field === "acepta_emails")
					) {
						setError(field, { type: "server", message: firstMessage });
					}
				}
			}
		}
	};

	const handleRestoreDefaults = () => {
		setSubmitError(null);
		setValue(
			"preferencia_notificacion",
			DEFAULT_NOTIFICATION_PREFERENCES.preferencia_notificacion,
			{
				shouldDirty: true,
			}
		);
		setValue("digest_dia_semana", DEFAULT_NOTIFICATION_PREFERENCES.digest_dia_semana, {
			shouldDirty: true,
		});
		setValue("digest_hora", DEFAULT_NOTIFICATION_PREFERENCES.digest_hora ?? "", {
			shouldDirty: true,
		});
		setValue("acepta_emails", DEFAULT_NOTIFICATION_PREFERENCES.acepta_emails, {
			shouldDirty: true,
		});
	};

	const busy = isSubmitting || mutation.isPending;
	const showDigestSchedule =
		Boolean(aceptaEmails) && (preferencia === "diaria" || preferencia === "semanal");

	let summaryText = "Solo verás notificaciones dentro del panel del Observatorio.";
	if (!aceptaEmails) {
		summaryText =
			"Correos desactivados: no se enviarán notificaciones por correo electrónico; las verás solo en el panel.";
	} else if (preferencia === "inmediata") {
		summaryText = "Recibirás un correo electrónico inmediato por cada evento relevante de tu rol.";
	} else if (preferencia === "diaria") {
		summaryText = `Recibirás un resumen diario por correo electrónico a las ${digestHora || "hora por definir"}.`;
	} else if (preferencia === "semanal") {
		summaryText = `Recibirás un resumen semanal cada ${getDayLabel(digestDia).toLowerCase()} a las ${digestHora || "hora por definir"}.`;
	}

	return (
		<div className="grid gap-6 lg:grid-cols-3">
			<div className="space-y-6 lg:col-span-2">
				{isReadOnly && (
					<Alert variant="info" icon={<Info className="size-4" />}>
						<AlertTitle>Modo de solo lectura</AlertTitle>
						<AlertDescription>
							El rol de simulación SIS-O permite consultar las preferencias, pero no modificarlas.
						</AlertDescription>
					</Alert>
				)}

				{savedBanner && !isDirty && (
					<Alert variant="success" icon={<CheckCircle2 className="size-4" />}>
						<AlertTitle>Preferencias guardadas</AlertTitle>
						<AlertDescription>
							Tu configuración de notificaciones y digest se actualizó correctamente.
						</AlertDescription>
					</Alert>
				)}

				{isDirty && !isReadOnly && (
					<Alert variant="warning" icon={<TriangleAlert className="size-4" />}>
						<AlertTitle>Tienes cambios sin guardar</AlertTitle>
						<AlertDescription>
							Guarda tus preferencias antes de salir o cancela para conservar la configuración
							actual.
						</AlertDescription>
					</Alert>
				)}

				{submitError && (
					<Alert variant="destructive" icon={<CircleAlert className="size-4" />}>
						<AlertTitle>No se pudieron guardar las preferencias</AlertTitle>
						<AlertDescription>{submitError}</AlertDescription>
					</Alert>
				)}

				<Card padding="none">
					<CardHeader>
						<div className="flex items-center gap-2">
							<Bell className="text-primary size-5" aria-hidden="true" />
							<CardTitle className="text-xl">Preferencias de notificación</CardTitle>
						</div>
						<p className="text-muted-foreground text-sm">
							Elige si deseas recibir avisos por correo y con qué frecuencia recibir el resumen.
						</p>
					</CardHeader>

					<Separator />

					<CardBody className="p-6">
						<form
							onSubmit={handleSubmit(onSubmit)}
							noValidate
							aria-label="Formulario de preferencias de notificación"
							className="space-y-6"
						>
							{/* Correo toggle */}
							<section className="flex items-start justify-between gap-4 rounded-lg border p-4">
								<div className="space-y-1">
									<div className="flex items-center gap-2">
										<Mail className="text-primary size-4" aria-hidden="true" />
										<Label htmlFor="pref-acepta-emails" className="text-sm font-semibold">
											Aceptar notificaciones por correo electrónico
										</Label>
									</div>
									<p id="pref-acepta-emails-help" className="text-muted-foreground text-xs">
										Al desactivar esta opción, el Observatorio no enviará correos automáticos y tus
										notificaciones permanecerán disponibles en el panel.
									</p>
								</div>

								<Controller
									control={control}
									name="acepta_emails"
									render={({ field }) => (
										<button
											id="pref-acepta-emails"
											type="button"
											role="switch"
											aria-checked={field.value}
											aria-describedby="pref-acepta-emails-help"
											disabled={busy || isReadOnly}
											onClick={() => field.onChange(!field.value)}
											className={cn(
												"focus-visible:ring-ring relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
												field.value ? "bg-primary" : "bg-muted-foreground/30"
											)}
										>
											<span className="sr-only">
												{field.value ? "Desactivar correos" : "Activar correos"}
											</span>
											<span
												aria-hidden="true"
												className={cn(
													"bg-background pointer-events-none inline-block size-5 rounded-full shadow-sm transition-transform",
													field.value ? "translate-x-5" : "translate-x-0"
												)}
											/>
										</button>
									)}
								/>
							</section>

							{/* Frecuencia */}
							<fieldset className="space-y-3" disabled={busy || isReadOnly}>
								<legend className="text-sm font-semibold">Frecuencia de notificación</legend>
								<div className="grid gap-3 sm:grid-cols-2">
									{PREFERENCIA_NOTIFICACION_OPTIONS.map((option) => {
										const selected = preferencia === option.value;
										return (
											<label
												key={option.value}
												className={cn(
													"flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors",
													selected
														? "border-primary bg-primary/5"
														: "border-border hover:bg-muted/50",
													(busy || isReadOnly) && "cursor-not-allowed opacity-60"
												)}
											>
												<input
													type="radio"
													value={option.value}
													{...register("preferencia_notificacion", {
														onChange: (event) => {
															const nextValue = event.target.value;
															if (nextValue === "diaria" && !digestHora) {
																setValue("digest_hora", "08:00", { shouldDirty: true });
															}
															if (nextValue === "semanal") {
																if (!digestDia) {
																	setValue("digest_dia_semana", "lunes", { shouldDirty: true });
																}
																if (!digestHora) {
																	setValue("digest_hora", "08:00", { shouldDirty: true });
																}
															}
														},
													})}
													className="text-primary mt-1"
												/>
												<div className="space-y-0.5">
													<span className="block text-sm font-medium">{option.label}</span>
													{option.description && (
														<span className="text-muted-foreground block text-xs">
															{option.description}
														</span>
													)}
												</div>
											</label>
										);
									})}
								</div>
							</fieldset>

							{/* Digest schedule */}
							{showDigestSchedule && (
								<>
									<Separator />
									<section className="space-y-4">
										<div className="flex items-center gap-2">
											<Clock className="text-primary size-4" aria-hidden="true" />
											<h2 className="text-sm font-semibold">Programación del digest</h2>
										</div>

										<div className="grid gap-4 sm:grid-cols-2">
											{preferencia === "semanal" && (
												<div className="space-y-1.5">
													<Label htmlFor="pref-digest-dia">Día de la semana</Label>
													<select
														id="pref-digest-dia"
														disabled={busy || isReadOnly}
														aria-invalid={Boolean(errors.digest_dia_semana)}
														aria-describedby={
															errors.digest_dia_semana ? "pref-digest-dia-error" : undefined
														}
														value={digestDia ?? ""}
														onChange={(event) =>
															setValue(
																"digest_dia_semana",
																(event.target.value || null) as typeof digestDia,
																{ shouldDirty: true, shouldValidate: true }
															)
														}
														className={cn(
															"border-input bg-background focus:border-ring focus:ring-ring/30 flex h-10 w-full rounded-md border px-3 text-sm outline-none focus:ring-2 disabled:opacity-50",
															errors.digest_dia_semana && "border-destructive"
														)}
													>
														<option value="">Selecciona un día</option>
														{DIA_SEMANA_OPTIONS.map((option) => (
															<option key={option.value} value={option.value}>
																{option.label}
															</option>
														))}
													</select>
													{errors.digest_dia_semana && (
														<p
															id="pref-digest-dia-error"
															role="alert"
															className="text-destructive text-xs"
														>
															{errors.digest_dia_semana.message}
														</p>
													)}
												</div>
											)}

											<div className="space-y-1.5">
												<Label htmlFor="pref-digest-hora">Hora de envío (24h)</Label>
												<Input
													id="pref-digest-hora"
													type="time"
													{...register("digest_hora")}
													disabled={busy || isReadOnly}
													variant={errors.digest_hora ? "error" : "default"}
													aria-invalid={Boolean(errors.digest_hora)}
													aria-describedby={
														errors.digest_hora ? "pref-digest-hora-error" : undefined
													}
												/>
												{errors.digest_hora && (
													<p
														id="pref-digest-hora-error"
														role="alert"
														className="text-destructive text-xs"
													>
														{errors.digest_hora.message}
													</p>
												)}
											</div>
										</div>
									</section>
								</>
							)}

							<div className="flex flex-wrap items-center justify-between gap-2 pt-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									disabled={busy || isReadOnly}
									onClick={handleRestoreDefaults}
								>
									<Sparkles className="mr-2 size-4" aria-hidden="true" />
									Restaurar valores por defecto
								</Button>

								<div className="flex flex-wrap items-center gap-2">
									<Button
										type="button"
										variant="outline"
										disabled={!isDirty || busy || isReadOnly}
										onClick={() => {
											setSubmitError(null);
											reset();
										}}
									>
										<RotateCcw className="mr-2 size-4" aria-hidden="true" />
										Cancelar
									</Button>
									<Button type="submit" disabled={!isDirty || busy || isReadOnly} aria-busy={busy}>
										<Save className="mr-2 size-4" aria-hidden="true" />
										{busy ? "Guardando..." : "Guardar preferencias"}
									</Button>
								</div>
							</div>
						</form>
					</CardBody>
				</Card>
			</div>

			<aside className="space-y-6">
				<Card padding="md" className="space-y-4">
					<h2 className="text-base font-semibold">Resumen actual</h2>

					<p className="text-muted-foreground text-sm">{summaryText}</p>

					<Separator />

					<dl className="space-y-2.5 text-sm">
						<div className="flex items-center justify-between gap-2">
							<dt className="text-muted-foreground">Correos</dt>
							<dd>
								<Badge variant={aceptaEmails ? "default" : "secondary"} size="sm">
									{aceptaEmails ? "Activados" : "Desactivados"}
								</Badge>
							</dd>
						</div>
						<div className="flex items-center justify-between gap-2">
							<dt className="text-muted-foreground">Frecuencia</dt>
							<dd className="font-medium">{getPreferenceLabel(preferencia)}</dd>
						</div>
						{showDigestSchedule && preferencia === "semanal" && (
							<div className="flex items-center justify-between gap-2">
								<dt className="text-muted-foreground">Día</dt>
								<dd className="font-medium">{getDayLabel(digestDia)}</dd>
							</div>
						)}
						{showDigestSchedule && (
							<div className="flex items-center justify-between gap-2">
								<dt className="text-muted-foreground">Hora</dt>
								<dd className="font-mono text-xs">{digestHora || "—"}</dd>
							</div>
						)}
					</dl>
				</Card>
			</aside>
		</div>
	);
}

export interface NotificationPreferencesFormProps {
	actor: AccountActor | null;
	isReadOnly?: boolean;
}

export function NotificationPreferencesForm({
	actor,
	isReadOnly = false,
}: NotificationPreferencesFormProps) {
	const {
		data: preferences,
		isLoading,
		isError,
		error,
		refetch,
	} = useNotificationPreferences(actor);
	const [savedBanner, setSavedBanner] = useState(false);

	if (!actor || isLoading) {
		return <PreferencesSkeleton />;
	}

	if (isError || !preferences) {
		const normalized = normalizeDataError(error);
		return (
			<ErrorState
				status={toErrorStateStatus(normalized.status)}
				title="No se pudieron cargar tus preferencias"
				detail={normalized.detail}
				code={normalized.code}
				onRetry={() => void refetch()}
			/>
		);
	}

	return (
		<PreferencesEditor
			key={`${actor.usuario_id}:${preferences.actualizado_en}`}
			actor={actor}
			preferences={preferences}
			isReadOnly={isReadOnly}
			savedBanner={savedBanner}
			onSaved={() => setSavedBanner(true)}
		/>
	);
}
