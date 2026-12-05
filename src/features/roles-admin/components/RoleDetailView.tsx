"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AlertCircle, ArrowLeft, FileText, KeyRound, Lock, Users } from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	buttonVariants,
	Card,
	Skeleton,
} from "@/components/ui";
import { isDataError } from "@/lib/data";
import { cn } from "@/lib/utils";

import { useRoleDetail } from "../hooks/useRolesAdmin";
import type { RolesAdminActor } from "../types";

import { PermissionMatrix } from "./PermissionMatrix";
import { ReadOnlyNotice } from "./ReadOnlyNotice";
import { RoleAssignmentsPanel } from "./RoleAssignmentsPanel";
import { RoleDataTab } from "./RoleDataTab";

export type RoleDetailTab = "datos" | "permisos" | "usuarios";

const TABS: Array<{ id: RoleDetailTab; label: string; icon: typeof FileText }> = [
	{ id: "datos", label: "Datos", icon: FileText },
	{ id: "permisos", label: "Permisos", icon: KeyRound },
	{ id: "usuarios", label: "Usuarios", icon: Users },
];

function parseTab(value: string | null): RoleDetailTab {
	if (value === "permisos" || value === "usuarios") {
		return value;
	}
	return "datos";
}

interface RoleDetailViewProps {
	roleCode: string;
	actor: RolesAdminActor | null;
	isReadOnly?: boolean;
	canManage?: boolean;
	notFoundFallback?: ReactNode;
}

export function RoleDetailView({
	roleCode,
	actor,
	isReadOnly = false,
	canManage = true,
	notFoundFallback,
}: RoleDetailViewProps) {
	const searchParams = useSearchParams();
	const pathname = usePathname();
	const router = useRouter();
	const activeTab = parseTab(searchParams.get("tab"));

	const { data: role, isLoading, isError, error, refetch } = useRoleDetail(actor, roleCode);
	const canWrite = !isReadOnly && canManage;

	function handleSelectTab(nextTab: RoleDetailTab) {
		const params = new URLSearchParams(searchParams.toString());
		if (nextTab === "datos") {
			params.delete("tab");
		} else {
			params.set("tab", nextTab);
		}
		const query = params.toString();
		router.replace(query ? `${pathname}?${query}` : pathname);
	}

	if (isLoading) {
		return (
			<div className="space-y-4">
				<Skeleton className="h-8 w-40" />
				<Card className="space-y-3">
					<Skeleton className="h-8 w-1/3" />
					<Skeleton className="h-4 w-2/3" />
				</Card>
				<Card className="space-y-3">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-24 w-full" />
				</Card>
			</div>
		);
	}

	if (isError) {
		if (isDataError(error) && error.status === 404) {
			return (
				notFoundFallback ?? (
					<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
						<AlertTitle>Rol no encontrado</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
							<span>{error.detail}</span>
							<Link
								href="/panel/administracion/roles"
								className={buttonVariants({ variant: "outline", size: "sm" })}
							>
								Volver a roles
							</Link>
						</AlertDescription>
					</Alert>
				)
			);
		}

		return (
			<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
				<AlertTitle>No pudimos cargar el detalle del rol</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
					<span>{isDataError(error) ? error.detail : "Ocurrió un error al consultar el rol."}</span>
					<Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
						Reintentar
					</Button>
				</AlertDescription>
			</Alert>
		);
	}

	if (!role) {
		return null;
	}

	return (
		<section aria-label={`Detalle del rol ${role.codigo}`} className="space-y-5">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<Link
					href="/panel/administracion/roles"
					className={buttonVariants({ variant: "ghost", size: "sm" })}
				>
					<ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
					Volver a roles
				</Link>
			</div>

			{isReadOnly && <ReadOnlyNotice />}

			<Card>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
					<div className="space-y-1.5">
						<div className="flex flex-wrap items-center gap-2">
							<h2 className="text-xl font-semibold tracking-tight">{role.nombre}</h2>
							<Badge variant="outline" className="font-mono text-xs">
								{role.codigo}
							</Badge>
							{role.activo ? (
								<Badge variant="success">Activo</Badge>
							) : (
								<Badge variant="destructive">Inactivo</Badge>
							)}
							{role.es_asignable ? (
								<Badge variant="success">Asignable</Badge>
							) : (
								<Badge variant="secondary">No asignable</Badge>
							)}
							{role.es_sistema && (
								<Badge variant="secondary" className="gap-1 text-xs">
									<Lock className="size-3" aria-hidden="true" />
									Sistema
								</Badge>
							)}
						</div>
						<p className="text-muted-foreground text-sm">{role.descripcion}</p>
					</div>

					<div className="text-muted-foreground flex shrink-0 flex-wrap gap-4 text-xs">
						<div>
							<span className="text-foreground block font-semibold">{role.total_permisos}</span>
							Permisos
						</div>
						<div>
							<span className="text-foreground block font-semibold">{role.usuarios_activos}</span>
							Usuarios activos
						</div>
						<div>
							<span className="text-foreground block font-semibold">#{role.orden}</span>
							Orden
						</div>
					</div>
				</div>
			</Card>

			<div
				role="tablist"
				aria-label="Pestañas del rol"
				className="border-border flex flex-wrap gap-1 border-b"
			>
				{TABS.map(({ id, label, icon: Icon }) => {
					const selected = activeTab === id;
					const count =
						id === "permisos"
							? role.total_permisos
							: id === "usuarios"
								? role.usuarios_activos
								: null;

					return (
						<button
							key={id}
							type="button"
							role="tab"
							aria-selected={selected}
							aria-controls={`role-panel-${id}`}
							id={`role-tab-${id}`}
							onClick={() => handleSelectTab(id)}
							className={cn(
								"-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
								selected
									? "border-primary text-primary"
									: "text-muted-foreground hover:border-border hover:text-foreground border-transparent"
							)}
						>
							<Icon className="size-4" aria-hidden="true" />
							<span>{label}</span>
							{count !== null && (
								<Badge variant="secondary" className="ml-0.5 text-xs">
									{count}
								</Badge>
							)}
						</button>
					);
				})}
			</div>

			<div role="tabpanel" id={`role-panel-${activeTab}`} aria-labelledby={`role-tab-${activeTab}`}>
				{activeTab === "datos" && <RoleDataTab role={role} actor={actor} canWrite={canWrite} />}
				{activeTab === "permisos" && (
					<PermissionMatrix role={role} actor={actor} canWrite={canWrite} />
				)}
				{activeTab === "usuarios" && (
					<RoleAssignmentsPanel role={role} actor={actor} canWrite={canWrite} />
				)}
			</div>
		</section>
	);
}
