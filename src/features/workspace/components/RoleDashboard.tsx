"use client";

import Link from "next/link";

import {
	ArrowRight,
	Check,
	ExternalLink,
	Mail,
	Minus,
	Phone,
	ShieldCheck,
	UserRound,
} from "lucide-react";

import {
	Badge,
	buttonVariants,
	Card,
	CardBody,
	CardDescription,
	CardHeader,
	CardTitle,
	Separator,
} from "@/components/ui";
import { useSession } from "@/features/auth";
import { buildProfilePath } from "@/lib/auth/redirect";
import { cn } from "@/lib/utils";

import { getSystemRoleForWorkspaceRole } from "../const/role-dashboard";
import { getWorkspaceRoleDefinition, getWorkspaceRoleLabel } from "../const/roles";
import { useEffectiveRole } from "../hooks/useEffectiveRole";

const ADMIN_LINKS = [
	{
		href: "/panel/administracion/usuarios",
		label: "Usuarios",
		description: "Consulta y administra las cuentas del sistema.",
		visible: true,
	},
	{
		href: "/panel/administracion/roles",
		label: "Roles",
		description: "Gestiona los roles del sistema y su información general.",
		visible: false,
	},
	{
		href: "/panel/administracion/permisos",
		label: "Permisos",
		description: "Administra el catálogo de permisos atómicos y su asignación.",
		visible: false,
	},
	{
		href: "/panel/administracion/asignaciones",
		label: "Asignaciones",
		description: "Asigna roles a usuarios y gestiona sus perfiles satélite.",
		visible: true,
	},
];

const SITE_LINKS = [
	{
		href: "/roles",
		label: "Roles y capacidades",
		description: "Consulta la matriz completa de roles del Observatorio.",
	},
	{
		href: "/",
		label: "Sitio público",
		description: "Vuelve a la portada y a la información abierta.",
	},
];

function getDisplayName(firstName: string, lastName: string, username: string): string {
	const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
	return fullName || username;
}

function getInitials(firstName: string, lastName: string, username: string): string {
	const initials = [firstName, lastName]
		.filter(Boolean)
		.map((part) => part.charAt(0))
		.join("")
		.toUpperCase();

	return initials || username.slice(0, 2).toUpperCase();
}

export function RoleDashboard() {
	const { effectiveRole, availableRoles, canChangeRole } = useEffectiveRole();
	const { session } = useSession();

	if (!session) {
		return null;
	}

	const { user } = session;
	const roleDefinition = getWorkspaceRoleDefinition(effectiveRole);
	const systemRole = getSystemRoleForWorkspaceRole(effectiveRole);
	const RoleIcon = systemRole?.icon ?? ShieldCheck;
	const displayName = getDisplayName(user.first_name, user.last_name, user.username);
	const initials = getInitials(user.first_name, user.last_name, user.username);
	const profilePath = buildProfilePath(user.username);

	return (
		<div className="space-y-6">
			{effectiveRole === "ADM-S" && (
				<section aria-labelledby="admin-modules-title" className="space-y-3">
					<div>
						<h2 id="admin-modules-title" className="text-lg font-semibold tracking-tight">
							Administración
						</h2>
						<p className="text-muted-foreground text-sm">
							Gestiona usuarios y asignaciones de la plataforma.
						</p>
					</div>
					<div className="grid gap-4 md:grid-cols-2">
						{ADMIN_LINKS.filter((link) => link.visible).map((link) => (
							<Link
								key={link.href}
								href={link.href}
								className="focus-visible:ring-ring group focus-visible:ring-offset-background block rounded-lg focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
							>
								<Card variant="interactive" padding="md" className="h-full">
									<div className="flex items-start justify-between gap-4">
										<div className="space-y-1.5">
											<h3 className="text-lg leading-tight font-semibold tracking-tight">
												{link.label}
											</h3>
											<p className="text-muted-foreground text-sm leading-relaxed">
												{link.description}
											</p>
										</div>
										<ArrowRight
											className="text-primary group-hover:text-foreground mt-0.5 size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
											aria-hidden="true"
										/>
									</div>
								</Card>
							</Link>
						))}
					</div>
				</section>
			)}

			<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
				<Card variant="elevated" padding="none">
					<CardHeader className="flex-row items-start gap-4">
						<span
							className="border-border bg-surface-1 text-primary flex size-12 shrink-0 items-center justify-center rounded-lg border"
							aria-hidden="true"
						>
							<RoleIcon className="size-6" strokeWidth={1.8} />
						</span>
						<div className="min-w-0 space-y-2">
							<div className="flex flex-wrap items-center gap-2">
								<Badge variant="default" size="sm">
									Rol activo · {effectiveRole}
								</Badge>
								{systemRole && (
									<Badge variant="outline" size="sm">
										{systemRole.accessLabel}
									</Badge>
								)}
							</div>
							<CardTitle className="text-xl">{roleDefinition.label}</CardTitle>
							<CardDescription className="leading-relaxed">
								{systemRole?.summary ?? roleDefinition.description}
							</CardDescription>
						</div>
					</CardHeader>

					<CardBody className="space-y-6">
						<Separator />

						<div className="grid gap-6 sm:grid-cols-2">
							<div>
								<h3 className="text-muted-foreground mb-3 font-mono text-[0.64rem] tracking-[0.14em] uppercase">
									Puede hacer
								</h3>
								<ul className="space-y-2.5">
									{(systemRole?.capabilities ?? []).map((capability) => (
										<li key={capability} className="flex gap-2.5 text-sm leading-relaxed">
											<Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
											<span className="text-muted-foreground">{capability}</span>
										</li>
									))}
								</ul>
							</div>
							<div>
								<h3 className="text-muted-foreground mb-3 font-mono text-[0.64rem] tracking-[0.14em] uppercase">
									Límites
								</h3>
								<ul className="space-y-2.5">
									{(systemRole?.boundaries ?? []).map((boundary) => (
										<li key={boundary} className="flex gap-2.5 text-sm leading-relaxed">
											<Minus
												className="text-muted-foreground mt-0.5 size-4 shrink-0"
												aria-hidden="true"
											/>
											<span className="text-muted-foreground">{boundary}</span>
										</li>
									))}
								</ul>
							</div>
						</div>
					</CardBody>
				</Card>

				<div className="space-y-6">
					<Card padding="md">
						<div className="flex items-center gap-3">
							<span
								className="bg-primary text-primary-foreground flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold"
								aria-hidden="true"
							>
								{initials}
							</span>
							<div className="min-w-0">
								<p className="truncate font-semibold">{displayName}</p>
								<p className="text-muted-foreground truncate text-sm">@{user.username}</p>
							</div>
						</div>

						<dl className="mt-5 space-y-3 text-sm">
							<div className="flex items-start gap-2.5">
								<Mail className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
								<div className="min-w-0">
									<dt className="text-muted-foreground text-xs">Correo electrónico</dt>
									<dd className="truncate">{user.email || "No registrado"}</dd>
								</div>
							</div>
							<div className="flex items-start gap-2.5">
								<Phone
									className="text-muted-foreground mt-0.5 size-4 shrink-0"
									aria-hidden="true"
								/>
								<div className="min-w-0">
									<dt className="text-muted-foreground text-xs">Teléfono</dt>
									<dd className="truncate">{user.phone || "No registrado"}</dd>
								</div>
							</div>
						</dl>

						<Separator className="my-5" />

						<div>
							<h3 className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
								Roles asignados
							</h3>
							<ul className="flex flex-wrap gap-2">
								{availableRoles.map((role) => {
									const isActive = role === effectiveRole;
									return (
										<li key={role}>
											<Badge variant={isActive ? "default" : "outline"} size="sm">
												{getWorkspaceRoleLabel(role)}
												{isActive ? " · activo" : ""}
											</Badge>
										</li>
									);
								})}
							</ul>
							{canChangeRole && (
								<p className="text-muted-foreground mt-3 text-xs leading-relaxed">
									Tienes más de un rol: puedes cambiar el rol activo desde la barra superior.
								</p>
							)}
						</div>

						<Link
							href={profilePath}
							className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-5 w-full")}
						>
							<UserRound className="mr-2 size-4" aria-hidden="true" />
							Ver mi perfil
						</Link>
					</Card>

					<Card padding="md">
						<h3 className="mb-3 text-sm font-semibold tracking-tight">Accesos rápidos</h3>
						<ul className="space-y-1">
							{SITE_LINKS.map((link) => (
								<li key={link.href}>
									<Link
										href={link.href}
										className="focus-visible:ring-ring group hover:bg-accent flex items-start justify-between gap-3 rounded-md px-2 py-2 transition-colors focus-visible:ring-2 focus-visible:outline-none"
									>
										<span className="min-w-0">
											<span className="block text-sm font-medium">{link.label}</span>
											<span className="text-muted-foreground block text-xs leading-relaxed">
												{link.description}
											</span>
										</span>
										<ExternalLink
											className="text-muted-foreground group-hover:text-foreground mt-0.5 size-4 shrink-0 transition-colors"
											aria-hidden="true"
										/>
									</Link>
								</li>
							))}
						</ul>
					</Card>
				</div>
			</div>
		</div>
	);
}
