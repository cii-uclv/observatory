"use client";

import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { Card, CardBody } from "@/components/ui";
import { useSession } from "@/features/auth";
import { PageHeader, RoleBadge, useEffectiveRole } from "@/features/workspace";

const ADMIN_LINKS = [
	{
		href: "/panel/administracion/roles",
		label: "Roles",
		description: "Gestiona los roles del sistema y su información general.",
	},
	{
		href: "/panel/administracion/permisos",
		label: "Permisos",
		description: "Administra el catálogo de permisos atómicos y su asignación.",
	},
	{
		href: "/panel/administracion/asignaciones",
		label: "Asignaciones",
		description: "Asigna roles a usuarios y gestiona sus perfiles satélite.",
	},
	{
		href: "/panel/administracion/usuarios",
		label: "Usuarios",
		description: "Consulta y administra las cuentas del sistema.",
	},
];

export default function PanelPage() {
	const { effectiveRole } = useEffectiveRole();
	const { session } = useSession();
	const userName = session?.user.first_name || session?.user.username || "";

	return (
		<div className="space-y-6">
			<PageHeader
				title={userName ? `Hola, ${userName}` : "Panel"}
				description="Accede a los módulos disponibles para tu rol."
				meta={
					<>
						<span>Rol activo:</span>
						<RoleBadge role={effectiveRole} />
					</>
				}
			/>

			{effectiveRole === "ADM-S" ? (
				<div className="grid gap-4 md:grid-cols-2">
					{ADMIN_LINKS.map((link) => (
						<Card key={link.href} padding="none">
							<CardBody className="flex items-start justify-between gap-4">
								<div className="space-y-1">
									<h2 className="font-semibold">{link.label}</h2>
									<p className="text-muted-foreground text-sm">{link.description}</p>
								</div>
								<Link
									href={link.href}
									className="text-primary hover:text-foreground shrink-0"
									aria-label={`Ir a ${link.label}`}
								>
									<ArrowRight className="size-5" aria-hidden="true" />
								</Link>
							</CardBody>
						</Card>
					))}
				</div>
			) : (
				<Card>
					<CardBody>
						<p className="text-muted-foreground text-sm">
							No hay módulos disponibles para tu rol en este momento.
						</p>
					</CardBody>
				</Card>
			)}
		</div>
	);
}
