import type { ReactNode } from "react";
import Link from "next/link";

import {
	CircleAlert,
	Clock,
	FileQuestion,
	LogIn,
	ServerCrash,
	ShieldX,
	TriangleAlert,
	WifiOff,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils";

export type ErrorStateStatus = 0 | 401 | 403 | 404 | 409 | 422 | 429 | 500;

interface StatusConfig {
	icon: ReactNode;
	title: string;
	description: string;
}

const STATUS_CONFIG: Record<ErrorStateStatus, StatusConfig> = {
	0: {
		icon: <WifiOff className="size-7" />,
		title: "Sin conexión",
		description: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
	},
	401: {
		icon: <LogIn className="size-7" />,
		title: "Sesión requerida",
		description:
			"Tu sesión expiró o no has iniciado sesión. Vuelve a iniciar sesión para continuar.",
	},
	403: {
		icon: <ShieldX className="size-7" />,
		title: "Sin permisos",
		description: "Tu rol activo no tiene acceso a esta sección.",
	},
	404: {
		icon: <FileQuestion className="size-7" />,
		title: "Recurso no encontrado",
		description: "La página o el recurso que buscas no existe o fue movido.",
	},
	409: {
		icon: <TriangleAlert className="size-7" />,
		title: "Conflicto de estado",
		description:
			"La operación entra en conflicto con el estado actual. Actualiza e inténtalo de nuevo.",
	},
	422: {
		icon: <CircleAlert className="size-7" />,
		title: "Datos no válidos",
		description: "Revisa los campos marcados y corrige los errores antes de continuar.",
	},
	429: {
		icon: <Clock className="size-7" />,
		title: "Demasiadas solicitudes",
		description: "Espera unos segundos antes de volver a intentarlo.",
	},
	500: {
		icon: <ServerCrash className="size-7" />,
		title: "Error del servidor",
		description: "Ocurrió un problema inesperado. Puedes reintentar en unos momentos.",
	},
};

interface ErrorStateProps {
	status?: ErrorStateStatus;
	title?: string;
	description?: string;
	detail?: string;
	code?: string;
	onRetry?: () => void;
	homeHref?: string;
	homeLabel?: string;
	action?: ReactNode;
	className?: string;
}

/**
 * Global error / no-permission state (UI-APP-09).
 *
 * Shows the backend `detail`/`code` when available and never exposes stack
 * traces. Destructive recovery actions are intentionally avoided for 403.
 */
export function ErrorState({
	status = 500,
	title,
	description,
	detail,
	code,
	onRetry,
	homeHref = "/panel",
	homeLabel = "Volver al panel",
	action,
	className,
}: ErrorStateProps) {
	const config = STATUS_CONFIG[status] ?? STATUS_CONFIG[500];
	const canRetry = Boolean(onRetry) && status !== 403;

	return (
		<div
			role="alert"
			aria-live="polite"
			className={cn(
				"bg-card mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-lg border p-8 text-center shadow-sm",
				className
			)}
		>
			<span className="bg-muted text-muted-foreground flex size-14 items-center justify-center rounded-full">
				{config.icon}
			</span>
			<div className="space-y-1">
				<h2 className="text-lg font-semibold">{title ?? config.title}</h2>
				<p className="text-muted-foreground text-sm">{description ?? config.description}</p>
				{detail && <p className="text-sm">{detail}</p>}
				{code && <p className="text-muted-foreground font-mono text-xs">{code}</p>}
			</div>
			<div className="flex flex-wrap items-center justify-center gap-2">
				{canRetry && (
					<Button size="sm" onClick={onRetry}>
						Reintentar
					</Button>
				)}
				{action}
				{status === 401 ? (
					<Link href="/login" className={buttonVariants({ size: "sm", variant: "outline" })}>
						Iniciar sesión
					</Link>
				) : (
					<Link href={homeHref} className={buttonVariants({ size: "sm", variant: "outline" })}>
						{homeLabel}
					</Link>
				)}
			</div>
		</div>
	);
}

export function ForbiddenState({ detail }: { detail?: string }) {
	return <ErrorState status={403} detail={detail} />;
}

export function NotFoundState({ detail }: { detail?: string }) {
	return <ErrorState status={404} detail={detail} />;
}

/**
 * Kept for future ad-hoc 401 handling without retry loops.
 */
export function UnauthorizedState({ detail }: { detail?: string }) {
	return <ErrorState status={401} detail={detail} />;
}
