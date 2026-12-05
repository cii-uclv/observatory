"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowLeft, CheckCircle2, CircleAlert, Lock, LogIn, User } from "lucide-react";

import { Alert, AlertDescription, AlertTitle, Button } from "@/components/ui";
import { sanitizeNextPath } from "@/lib/auth/redirect";

import { useLoginUser, usePasswordToggle, useSession } from "../hooks";

import { AuthSwitchLink, InputField, RigthAddon } from ".";

interface LoginFormProps {
	nextPath?: string;
	registered?: boolean;
	expired?: boolean;
}

export const LoginForm = ({ nextPath, registered = false, expired = false }: LoginFormProps) => {
	const router = useRouter();
	const { session, isLoading: isSessionLoading } = useSession();
	const { register, handleSubmit, errors, isSubmitting, errorMessage } = useLoginUser({
		redirectTo: nextPath,
	});
	const { showPassword, togglePasswordVisibility, inputType } = usePasswordToggle();
	const showRegisteredNotice = registered;
	const showExpiredNotice = expired;

	useEffect(() => {
		if (!isSessionLoading && session && !isSubmitting) {
			router.replace(sanitizeNextPath(nextPath) ?? "/panel");
		}
	}, [isSessionLoading, isSubmitting, nextPath, router, session]);

	useEffect(() => {
		if (!registered && !expired) {
			return;
		}

		const url = new URL(window.location.href);
		url.searchParams.delete("registered");
		url.searchParams.delete("expired");
		window.history.replaceState(null, "", `${url.pathname}${url.search}`);
	}, [expired, registered]);

	return (
		<div className="w-full max-w-md">
			<div className="bg-card text-card-foreground border-border rounded-lg border p-8 shadow-xl">
				{/* Header */}
				<div className="mb-8 flex flex-col items-center gap-6 text-center">
					<div className="text-primary mb-2 size-16">
						<svg fill="currentColor" viewBox="0 0 48 48">
							<path d="M24 45.8096C19.6865 45.8096 15.4698 44.5305 11.8832 42.134C8.29667 39.7376 5.50128 36.3314 3.85056 32.3462C2.19985 28.361 1.76794 23.9758 2.60947 19.7452C3.451 15.5145 5.52816 11.6284 8.57829 8.5783C11.6284 5.52817 15.5145 3.45101 19.7452 2.60948C23.9758 1.76795 28.361 2.19986 32.3462 3.85057C36.3314 5.50129 39.7376 8.29668 42.134 11.8833C44.5305 15.4698 45.8096 19.6865 45.8096 24L24 24L24 45.8096Z" />
						</svg>
					</div>
					<h1 className="text-2xl font-bold tracking-tight">Iniciar Sesión</h1>
					<p className="text-muted-foreground text-sm">Acceda al portal del Observatorio Cubano</p>
				</div>

				{showExpiredNotice && (
					<Alert variant="warning" className="mb-5" icon={<CircleAlert size={18} />}>
						<AlertTitle>Tu sesión ha expirado</AlertTitle>
						<AlertDescription>
							Inicia sesión de nuevo para continuar donde lo dejaste.
						</AlertDescription>
					</Alert>
				)}

				{showRegisteredNotice && (
					<Alert variant="success" className="mb-5" icon={<CheckCircle2 size={18} />}>
						<AlertTitle>Cuenta creada</AlertTitle>
						<AlertDescription>Ya puedes iniciar sesión con tus credenciales.</AlertDescription>
					</Alert>
				)}

				<form
					className="flex flex-col gap-5"
					onSubmit={handleSubmit}
					noValidate
					aria-label="Formulario de inicio de sesión"
				>
					{/* Usuario o correo */}
					<InputField
						name="username"
						label="Usuario o Correo Electrónico"
						type="text"
						field={register("username")}
						error={errors.username}
						placeholder="usuario o correo@dominio.cu"
						required
						icon={<User size={18} strokeWidth={2.5} />}
						labelClassName="font-semibold"
					/>

					{/* Contraseña */}
					<InputField
						name="password"
						label="Contraseña"
						type={inputType}
						field={register("password")}
						error={errors.password}
						placeholder="••••••••"
						required
						icon={<Lock size={18} strokeWidth={2.5} />}
						labelClassName="font-semibold"
						rightAddon={
							<RigthAddon
								showPassword={showPassword}
								togglePasswordVisibility={togglePasswordVisibility}
							/>
						}
					/>

					{/* Recordarme */}
					{/* Se comento porque aun no estan implementadas estas funcionalidades en el backend */}
					{/* <div className="mt-1 flex items-center justify-between">
						<label className="group flex cursor-pointer items-center gap-2 text-sm">
							<input
								type="checkbox"
								className="border-input text-primary focus:ring-primary bg-background rounded"
								aria-label="Recordarme en este dispositivo"
							/>
							<span className="text-muted-foreground group-hover:text-foreground transition-colors">
								Recordarme
							</span>
						</label>
						<Link
							href="/reset-password"
							onClick={(e) => {
								if (isSubmitting) {
									e.preventDefault();
								}
							}}
							className="text-primary text-sm font-medium hover:underline"
						>
							¿Olvidó su contraseña?
						</Link>
					</div> */}

					{/* Cartel de Error */}
					{errorMessage && (
						<div
							role="alert"
							aria-live="assertive"
							aria-atomic="true"
							className="text-destructive bg-destructive/10 border-destructive/30 rounded-lg border p-3 text-sm font-medium"
						>
							{errorMessage}
						</div>
					)}

					<Button
						type="submit"
						disabled={isSubmitting}
						aria-busy={isSubmitting}
						aria-label={isSubmitting ? "Procesando login" : "Botón entrar"}
						className="bg-primary text-primary-foreground shadow-primary/20 focus-visible:outline-ring mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl font-bold shadow-md transition-all hover:opacity-90 focus-visible:ring-offset-2 focus-visible:outline-2 disabled:opacity-50"
					>
						<span>{isSubmitting ? "Entrando..." : "Entrar"}</span>
						<LogIn size={20} aria-hidden="true" />
					</Button>
				</form>

				<AuthSwitchLink
					question="¿No tiene una cuenta?"
					text_action="Solicite acceso aquí"
					disabled={isSubmitting}
					url="/register"
				/>

				<div className="mt-4 text-center">
					<Link
						href="/"
						className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
					>
						<ArrowLeft size={14} aria-hidden="true" />
						<span>Volver al inicio</span>
					</Link>
				</div>
			</div>
		</div>
	);
};
