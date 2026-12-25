"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Database, KeyRound, Server, Shield, UserPlus, Users } from "lucide-react";

import { cn } from "@/lib/utils";

const ADMIN_TABS = [
	{
		href: "/panel/administracion/roles",
		label: "Roles",
		icon: Shield,
	},
	{
		href: "/panel/administracion/permisos",
		label: "Permisos",
		icon: KeyRound,
	},
	{
		href: "/panel/administracion/asignaciones",
		label: "Asignaciones",
		icon: UserPlus,
	},
	{
		href: "/panel/administracion/catalogos",
		label: "Catálogos",
		icon: Database,
	},
	{
		href: "/panel/administracion/usuarios",
		label: "Usuarios",
		icon: Users,
	},
	{
		href: "/panel/administracion/sistema",
		label: "Sistema",
		icon: Server,
	},
] as const;

export function AdminSubnav() {
	const pathname = usePathname();

	return (
		<nav aria-label="Secciones de administración" className="border-border border-b">
			<ul className="-mb-px flex flex-wrap gap-1">
				{ADMIN_TABS.map(({ href, label, icon: Icon }) => {
					const isActive = pathname === href || pathname.startsWith(`${href}/`);

					return (
						<li key={href}>
							<Link
								href={href}
								aria-current={isActive ? "page" : undefined}
								className={cn(
									"inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
									isActive
										? "border-primary text-primary"
										: "text-muted-foreground hover:border-border hover:text-foreground border-transparent"
								)}
							>
								<Icon className="size-4" aria-hidden="true" />
								<span>{label}</span>
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
