"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	CheckCircle2,
	CircleAlert,
	Info,
	KeyRound,
	RotateCcw,
	Save,
	ShieldCheck,
	TriangleAlert,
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
	Input,
	Label,
	Separator,
	Skeleton,
} from "@/components/ui";
import { ErrorState, type ErrorStateStatus, RoleBadge } from "@/features/workspace";
import { isDataError, normalizeDataError } from "@/lib/data";

import { useAccountProfile, useUpdateAccountProfile } from "../hooks/useAccountProfile";
import { type ProfileFormInput, type ProfileFormValues, profileSchema } from "../schemas/account";
import type { AccountActor, AccountProfile } from "../types";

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

function getInitials(profile: AccountProfile): string {
	const value = [profile.nombres, profile.apellidos]
		.filter(Boolean)
		.map((part) => part.trim().charAt(0))
		.join("")
		.toUpperCase();

	return value || profile.nombre_usuario.slice(0, 2).toUpperCase();
}

function formatUpdatedAt(iso: string): string {
	const parsed = new Date(iso);
	if (Number.isNaN(parsed.getTime())) {
		return iso;
	}

	return new Intl.DateTimeFormat("es-CU", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	}).format(parsed);
}

function ProfileSkeleton() {
	return (
		<div className="grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label="Cargando perfil">
			<Card className="lg:col-span-2" padding="none">
				<CardHeader>
					<div className="flex items-center gap-4">
						<Skeleton className="size-16 rounded-full" />
						<div className="space-y-2">
							<Skeleton className="h-5 w-48" />
							<Skeleton className="h-4 w-32" />
						</div>
					</div>
				</CardHeader>
				<CardBody className="space-y-4">
					<Separator />
					<div className="grid gap-4 sm:grid-cols-2">
						{Array.from({ length: 4 }).map((_, index) => (
							<div key={index} className="space-y-2">
								<Skeleton className="h-4 w-28" />
								<Skeleton className="h-10 w-full" />
							</div>
						))}
					</div>
				</CardBody>
			</Card>
			<Card padding="md" className="space-y-4">
				<Skeleton className="h-5 w-36" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-3/4" />
			</Card>
		</div>
	);
}

interface ProfileEditorProps {
	actor: AccountActor;
	profile: AccountProfile;
	isReadOnly: boolean;
	savedBanner: boolean;
	onSaved: () => void;
}

function ProfileEditor({ actor, profile, isReadOnly, savedBanner, onSaved }: ProfileEditorProps) {
	const updateMutation = useUpdateAccountProfile(actor);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		reset,
		setError,
		formState: { errors, isDirty, isSubmitting },
	} = useForm<ProfileFormInput, unknown, ProfileFormValues>({
		resolver: zodResolver(profileSchema),
		defaultValues: {
			nombres: profile.nombres,
			apellidos: profile.apellidos,
			telefono: profile.telefono ?? "",
			fecha_nacimiento: profile.fecha_nacimiento ?? "",
			direccion: profile.direccion ?? "",
			foto: profile.foto ?? "",
		},
	});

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

	const onSubmit = async (values: ProfileFormValues) => {
		setSubmitError(null);

		try {
			await updateMutation.mutateAsync(values);
			onSaved();
		} catch (error) {
			const normalized = normalizeDataError(error);
			setSubmitError(normalized.detail);

			if (isDataError(error) && error.hasFieldErrors()) {
				for (const [field, messages] of Object.entries(error.fields)) {
					const firstMessage = messages[0];
					if (
						firstMessage &&
						(field === "nombres" ||
							field === "apellidos" ||
							field === "telefono" ||
							field === "fecha_nacimiento" ||
							field === "direccion" ||
							field === "foto")
					) {
						setError(field, { type: "server", message: firstMessage });
					}
				}
			}
		}
	};

	const busy = isSubmitting || updateMutation.isPending;

	return (
		<div className="grid gap-6 lg:grid-cols-3">
			<div className="space-y-6 lg:col-span-2">
				{isReadOnly && (
					<Alert variant="info" icon={<Info className="size-4" />}>
						<AlertTitle>Modo de solo lectura</AlertTitle>
						<AlertDescription>
							El rol de simulación SIS-O permite consultar la información de la cuenta, pero no
							modificar datos del perfil.
						</AlertDescription>
					</Alert>
				)}

				{savedBanner && !isDirty && (
					<Alert variant="success" icon={<CheckCircle2 className="size-4" />}>
						<AlertTitle>Perfil actualizado</AlertTitle>
						<AlertDescription>
							Tus datos personales y de contacto se guardaron correctamente.
						</AlertDescription>
					</Alert>
				)}

				{isDirty && !isReadOnly && (
					<Alert variant="warning" icon={<TriangleAlert className="size-4" />}>
						<AlertTitle>Tienes cambios sin guardar</AlertTitle>
						<AlertDescription>
							Guarda tus cambios antes de salir de esta pantalla o usa «Cancelar» para restaurar los
							valores actuales.
						</AlertDescription>
					</Alert>
				)}

				{submitError && (
					<Alert variant="destructive" icon={<CircleAlert className="size-4" />}>
						<AlertTitle>No se pudo actualizar el perfil</AlertTitle>
						<AlertDescription>{submitError}</AlertDescription>
					</Alert>
				)}

				<Card padding="none">
					<CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex items-center gap-4">
							<div
								className="bg-primary text-primary-foreground flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-bold"
								aria-hidden="true"
							>
								{getInitials(profile)}
							</div>
							<div className="min-w-0">
								<CardTitle className="text-xl">
									{[profile.nombres, profile.apellidos].filter(Boolean).join(" ") ||
										profile.nombre_usuario}
								</CardTitle>
								<p className="text-muted-foreground text-sm">@{profile.nombre_usuario}</p>
								<p className="text-muted-foreground truncate text-xs">
									{profile.correo_electronico}
								</p>
							</div>
						</div>
						<Badge variant={profile.activo ? "default" : "secondary"} size="sm">
							{profile.activo ? "Cuenta activa" : "Cuenta inactiva"}
						</Badge>
					</CardHeader>

					<Separator />

					<CardBody className="p-6">
						<form
							onSubmit={handleSubmit(onSubmit)}
							noValidate
							aria-label="Formulario de perfil de usuario"
							className="space-y-6"
						>
							<section className="space-y-4">
								<div>
									<h2 className="text-base font-semibold">Identidad</h2>
									<p className="text-muted-foreground text-xs">
										El nombre de usuario y el correo se gestionan desde tu cuenta autenticada.
									</p>
								</div>

								<div className="grid gap-4 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="perfil-usuario">Nombre de usuario</Label>
										<Input id="perfil-usuario" value={profile.nombre_usuario} disabled readOnly />
									</div>
									<div className="space-y-1.5">
										<Label htmlFor="perfil-correo">Correo electrónico</Label>
										<Input
											id="perfil-correo"
											type="email"
											value={profile.correo_electronico}
											disabled
											readOnly
										/>
									</div>
								</div>

								<div className="grid gap-4 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="perfil-nombres">Nombres</Label>
										<Input
											id="perfil-nombres"
											{...register("nombres")}
											disabled={busy || isReadOnly}
											variant={errors.nombres ? "error" : "default"}
											aria-invalid={Boolean(errors.nombres)}
											aria-describedby={errors.nombres ? "perfil-nombres-error" : undefined}
										/>
										{errors.nombres && (
											<p
												id="perfil-nombres-error"
												role="alert"
												className="text-destructive text-xs"
											>
												{errors.nombres.message}
											</p>
										)}
									</div>

									<div className="space-y-1.5">
										<Label htmlFor="perfil-apellidos">Apellidos</Label>
										<Input
											id="perfil-apellidos"
											{...register("apellidos")}
											disabled={busy || isReadOnly}
											variant={errors.apellidos ? "error" : "default"}
											aria-invalid={Boolean(errors.apellidos)}
											aria-describedby={errors.apellidos ? "perfil-apellidos-error" : undefined}
										/>
										{errors.apellidos && (
											<p
												id="perfil-apellidos-error"
												role="alert"
												className="text-destructive text-xs"
											>
												{errors.apellidos.message}
											</p>
										)}
									</div>
								</div>
							</section>

							<Separator />

							<section className="space-y-4">
								<div>
									<h2 className="text-base font-semibold">Contacto y datos personales</h2>
									<p className="text-muted-foreground text-xs">
										Estos datos son opcionales y se guardan en tu perfil del Observatorio.
									</p>
								</div>

								<div className="grid gap-4 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="perfil-telefono">Teléfono</Label>
										<Input
											id="perfil-telefono"
											type="tel"
											placeholder="+53 7 830 0100"
											{...register("telefono")}
											disabled={busy || isReadOnly}
											variant={errors.telefono ? "error" : "default"}
											aria-invalid={Boolean(errors.telefono)}
											aria-describedby={errors.telefono ? "perfil-telefono-error" : undefined}
										/>
										{errors.telefono && (
											<p
												id="perfil-telefono-error"
												role="alert"
												className="text-destructive text-xs"
											>
												{errors.telefono.message}
											</p>
										)}
									</div>

									<div className="space-y-1.5">
										<Label htmlFor="perfil-fecha-nacimiento">Fecha de nacimiento</Label>
										<Input
											id="perfil-fecha-nacimiento"
											type="date"
											{...register("fecha_nacimiento")}
											disabled={busy || isReadOnly}
											variant={errors.fecha_nacimiento ? "error" : "default"}
											aria-invalid={Boolean(errors.fecha_nacimiento)}
											aria-describedby={
												errors.fecha_nacimiento ? "perfil-fecha-nacimiento-error" : undefined
											}
										/>
										{errors.fecha_nacimiento && (
											<p
												id="perfil-fecha-nacimiento-error"
												role="alert"
												className="text-destructive text-xs"
											>
												{errors.fecha_nacimiento.message}
											</p>
										)}
									</div>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="perfil-direccion">Dirección</Label>
									<Input
										id="perfil-direccion"
										placeholder="Dirección institucional o de contacto"
										{...register("direccion")}
										disabled={busy || isReadOnly}
										variant={errors.direccion ? "error" : "default"}
										aria-invalid={Boolean(errors.direccion)}
										aria-describedby={errors.direccion ? "perfil-direccion-error" : undefined}
									/>
									{errors.direccion && (
										<p
											id="perfil-direccion-error"
											role="alert"
											className="text-destructive text-xs"
										>
											{errors.direccion.message}
										</p>
									)}
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="perfil-foto">URL de foto de perfil (opcional)</Label>
									<Input
										id="perfil-foto"
										type="url"
										placeholder="https://..."
										{...register("foto")}
										disabled={busy || isReadOnly}
										variant={errors.foto ? "error" : "default"}
										aria-invalid={Boolean(errors.foto)}
										aria-describedby={errors.foto ? "perfil-foto-error" : undefined}
									/>
									{errors.foto && (
										<p id="perfil-foto-error" role="alert" className="text-destructive text-xs">
											{errors.foto.message}
										</p>
									)}
								</div>
							</section>

							<div className="flex flex-wrap items-center justify-end gap-2 pt-2">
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
									{busy ? "Guardando..." : "Guardar cambios"}
								</Button>
							</div>
						</form>
					</CardBody>
				</Card>
			</div>

			<aside className="space-y-6">
				<Card padding="md" className="space-y-4">
					<div className="flex items-center gap-2">
						<ShieldCheck className="text-primary size-5" aria-hidden="true" />
						<h2 className="text-base font-semibold">Estado de la cuenta</h2>
					</div>

					<dl className="space-y-3 text-sm">
						<div className="flex items-center justify-between gap-2">
							<dt className="text-muted-foreground">ID de usuario</dt>
							<dd className="font-mono text-xs">{profile.usuario_id}</dd>
						</div>
						<div className="flex items-center justify-between gap-2">
							<dt className="text-muted-foreground">Estado</dt>
							<dd>
								<Badge variant={profile.activo ? "default" : "secondary"} size="sm">
									{profile.activo ? "Activa" : "Inactiva"}
								</Badge>
							</dd>
						</div>
						<div className="flex items-center justify-between gap-2">
							<dt className="text-muted-foreground">Última actualización</dt>
							<dd className="text-xs">{formatUpdatedAt(profile.actualizado_en)}</dd>
						</div>
					</dl>

					<Separator />

					<div className="space-y-2">
						<p className="text-muted-foreground text-xs font-semibold uppercase">Roles activos</p>
						<div className="flex flex-wrap gap-2">
							{profile.roles.length > 0 ? (
								profile.roles.map((role) => (
									<RoleBadge
										key={role}
										role={role}
										tone={role === profile.rol_principal ? "default" : "outline"}
									/>
								))
							) : (
								<span className="text-muted-foreground text-xs">Sin roles asignados</span>
							)}
						</div>
					</div>

					<Separator />

					<div className="space-y-2">
						<p className="text-muted-foreground text-xs font-semibold uppercase">Seguridad</p>
						<Link
							href="/panel/mi-cuenta/seguridad"
							className={buttonVariants({ variant: "outline", size: "sm", className: "w-full" })}
						>
							<KeyRound className="mr-2 size-4" aria-hidden="true" />
							Cambiar contraseña
						</Link>
					</div>
				</Card>
			</aside>
		</div>
	);
}

export interface ProfileFormProps {
	actor: AccountActor | null;
	isReadOnly?: boolean;
}

export function ProfileForm({ actor, isReadOnly = false }: ProfileFormProps) {
	const { data: profile, isLoading, isError, error, refetch } = useAccountProfile(actor);
	const [savedBanner, setSavedBanner] = useState(false);

	if (!actor || isLoading) {
		return <ProfileSkeleton />;
	}

	if (isError || !profile) {
		const normalized = normalizeDataError(error);
		return (
			<ErrorState
				status={toErrorStateStatus(normalized.status)}
				title="No se pudo cargar tu perfil"
				detail={normalized.detail}
				code={normalized.code}
				onRetry={() => void refetch()}
			/>
		);
	}

	return (
		<ProfileEditor
			key={`${profile.usuario_id}:${profile.actualizado_en}`}
			actor={actor}
			profile={profile}
			isReadOnly={isReadOnly}
			savedBanner={savedBanner}
			onSaved={() => setSavedBanner(true)}
		/>
	);
}
