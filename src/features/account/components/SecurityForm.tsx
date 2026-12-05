"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	CheckCircle2,
	CircleAlert,
	Eye,
	EyeOff,
	Info,
	KeyRound,
	RotateCcw,
	ShieldAlert,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Button,
	Card,
	CardBody,
	CardHeader,
	CardTitle,
	Input,
	Label,
	Separator,
} from "@/components/ui";
import { isDataError, normalizeDataError } from "@/lib/data";

import { useChangePassword } from "../hooks/useChangePassword";
import {
	type ChangePasswordFormInput,
	type ChangePasswordFormValues,
	changePasswordSchema,
} from "../schemas/account";
import type { AccountActor } from "../types";

export interface SecurityFormProps {
	actor: AccountActor | null;
	isReadOnly?: boolean;
}

export function SecurityForm({ actor, isReadOnly = false }: SecurityFormProps) {
	const mutation = useChangePassword(actor);
	const [showCurrent, setShowCurrent] = useState(false);
	const [showNext, setShowNext] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);
	const [submitError, setSubmitError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		reset,
		setError,
		formState: { errors, isDirty, isSubmitting },
	} = useForm<ChangePasswordFormInput, unknown, ChangePasswordFormValues>({
		resolver: zodResolver(changePasswordSchema),
		defaultValues: {
			current_password: "",
			new_password: "",
			confirm_password: "",
		},
	});

	const onSubmit = async (values: ChangePasswordFormValues) => {
		setSuccessMessage(null);
		setSubmitError(null);

		try {
			const result = await mutation.mutateAsync({
				current_password: values.current_password,
				new_password: values.new_password,
			});
			setSuccessMessage(result.message);
			reset();
		} catch (error) {
			const normalized = normalizeDataError(error);
			setSubmitError(normalized.detail);

			if (isDataError(error) && error.hasFieldErrors()) {
				for (const [field, messages] of Object.entries(error.fields)) {
					const firstMessage = messages[0];
					if (
						firstMessage &&
						(field === "current_password" ||
							field === "new_password" ||
							field === "confirm_password")
					) {
						setError(field, { type: "server", message: firstMessage });
					}
				}
			}
		}
	};

	const busy = isSubmitting || mutation.isPending;

	return (
		<div className="grid gap-6 lg:grid-cols-3">
			<div className="space-y-6 lg:col-span-2">
				{isReadOnly && (
					<Alert variant="info" icon={<Info className="size-4" />}>
						<AlertTitle>Modo de solo lectura</AlertTitle>
						<AlertDescription>
							El rol de simulación SIS-O no permite cambiar la contraseña de la cuenta.
						</AlertDescription>
					</Alert>
				)}

				{successMessage && (
					<Alert variant="success" icon={<CheckCircle2 className="size-4" />}>
						<AlertTitle>Contraseña actualizada</AlertTitle>
						<AlertDescription>{successMessage}</AlertDescription>
					</Alert>
				)}

				{submitError && (
					<Alert variant="destructive" icon={<CircleAlert className="size-4" />}>
						<AlertTitle>No se pudo cambiar la contraseña</AlertTitle>
						<AlertDescription>{submitError}</AlertDescription>
					</Alert>
				)}

				<Card padding="none">
					<CardHeader>
						<div className="flex items-center gap-2">
							<KeyRound className="text-primary size-5" aria-hidden="true" />
							<CardTitle className="text-xl">Cambiar contraseña</CardTitle>
						</div>
						<p className="text-muted-foreground text-sm">
							Introduce tu contraseña actual y define una nueva contraseña segura.
						</p>
					</CardHeader>

					<Separator />

					<CardBody className="p-6">
						<form
							onSubmit={handleSubmit(onSubmit)}
							noValidate
							aria-label="Formulario de cambio de contraseña"
							className="space-y-5"
						>
							<div className="space-y-1.5">
								<Label htmlFor="security-current-password">Contraseña actual</Label>
								<div className="relative">
									<Input
										id="security-current-password"
										type={showCurrent ? "text" : "password"}
										autoComplete="current-password"
										placeholder="••••••••"
										className="pr-10"
										{...register("current_password")}
										disabled={busy || isReadOnly || !actor}
										variant={errors.current_password ? "error" : "default"}
										aria-invalid={Boolean(errors.current_password)}
										aria-describedby={
											errors.current_password ? "security-current-password-error" : undefined
										}
									/>
									<button
										type="button"
										onClick={() => setShowCurrent((prev) => !prev)}
										aria-pressed={showCurrent}
										aria-label={
											showCurrent ? "Ocultar contraseña actual" : "Mostrar contraseña actual"
										}
										className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 p-1"
									>
										{showCurrent ? (
											<EyeOff className="size-4" aria-hidden="true" />
										) : (
											<Eye className="size-4" aria-hidden="true" />
										)}
									</button>
								</div>
								{errors.current_password && (
									<p
										id="security-current-password-error"
										role="alert"
										className="text-destructive text-xs"
									>
										{errors.current_password.message}
									</p>
								)}
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="security-new-password">Nueva contraseña</Label>
								<div className="relative">
									<Input
										id="security-new-password"
										type={showNext ? "text" : "password"}
										autoComplete="new-password"
										placeholder="Mínimo 8 caracteres"
										className="pr-10"
										{...register("new_password")}
										disabled={busy || isReadOnly || !actor}
										variant={errors.new_password ? "error" : "default"}
										aria-invalid={Boolean(errors.new_password)}
										aria-describedby={
											errors.new_password
												? "security-new-password-error"
												: "security-new-password-help"
										}
									/>
									<button
										type="button"
										onClick={() => setShowNext((prev) => !prev)}
										aria-pressed={showNext}
										aria-label={showNext ? "Ocultar nueva contraseña" : "Mostrar nueva contraseña"}
										className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 p-1"
									>
										{showNext ? (
											<EyeOff className="size-4" aria-hidden="true" />
										) : (
											<Eye className="size-4" aria-hidden="true" />
										)}
									</button>
								</div>
								{errors.new_password ? (
									<p
										id="security-new-password-error"
										role="alert"
										className="text-destructive text-xs"
									>
										{errors.new_password.message}
									</p>
								) : (
									<p id="security-new-password-help" className="text-muted-foreground text-xs">
										Usa al menos 8 caracteres y una contraseña distinta a la actual.
									</p>
								)}
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="security-confirm-password">Confirmar nueva contraseña</Label>
								<div className="relative">
									<Input
										id="security-confirm-password"
										type={showConfirm ? "text" : "password"}
										autoComplete="new-password"
										placeholder="Repite la nueva contraseña"
										className="pr-10"
										{...register("confirm_password")}
										disabled={busy || isReadOnly || !actor}
										variant={errors.confirm_password ? "error" : "default"}
										aria-invalid={Boolean(errors.confirm_password)}
										aria-describedby={
											errors.confirm_password ? "security-confirm-password-error" : undefined
										}
									/>
									<button
										type="button"
										onClick={() => setShowConfirm((prev) => !prev)}
										aria-pressed={showConfirm}
										aria-label={
											showConfirm
												? "Ocultar confirmación de contraseña"
												: "Mostrar confirmación de contraseña"
										}
										className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 p-1"
									>
										{showConfirm ? (
											<EyeOff className="size-4" aria-hidden="true" />
										) : (
											<Eye className="size-4" aria-hidden="true" />
										)}
									</button>
								</div>
								{errors.confirm_password && (
									<p
										id="security-confirm-password-error"
										role="alert"
										className="text-destructive text-xs"
									>
										{errors.confirm_password.message}
									</p>
								)}
							</div>

							<div className="flex flex-wrap items-center justify-end gap-2 pt-2">
								<Button
									type="button"
									variant="outline"
									disabled={!isDirty || busy || isReadOnly}
									onClick={() => {
										setSubmitError(null);
										setSuccessMessage(null);
										reset();
									}}
								>
									<RotateCcw className="mr-2 size-4" aria-hidden="true" />
									Cancelar
								</Button>
								<Button type="submit" disabled={busy || isReadOnly || !actor} aria-busy={busy}>
									{busy ? "Actualizando..." : "Guardar contraseña"}
								</Button>
							</div>
						</form>
					</CardBody>
				</Card>
			</div>

			<aside className="space-y-6">
				<Card padding="md" className="space-y-3">
					<div className="flex items-center gap-2">
						<ShieldAlert className="text-primary size-5" aria-hidden="true" />
						<h2 className="text-base font-semibold">Recomendaciones</h2>
					</div>
					<ul className="text-muted-foreground list-disc space-y-2 pl-4 text-sm">
						<li>Utiliza al menos 8 caracteres combinando letras, números y símbolos.</li>
						<li>Evita reutilizar contraseñas de otros servicios institucionales o personales.</li>
						<li>No compartas tus credenciales; cada rol cuenta con su propia auditoría.</li>
					</ul>
				</Card>
			</aside>
		</div>
	);
}
