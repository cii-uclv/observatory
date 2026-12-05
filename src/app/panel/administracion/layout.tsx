"use client";

import type { ReactNode } from "react";

import { AdminSubnav } from "@/features/roles-admin";
import { PageHeader, RoleBadge, useEffectiveRole } from "@/features/workspace";

export default function AdministracionLayout({ children }: { children: ReactNode }) {
	const { effectiveRole } = useEffectiveRole();

	return (
		<div className="space-y-6">
			<PageHeader
				title="Administración"
				description="Gestiona roles, permisos atómicos, asignaciones y configuración del Observatorio."
				meta={
					<>
						<span>Rol activo:</span>
						<RoleBadge role={effectiveRole} />
					</>
				}
			/>

			<AdminSubnav />

			<div>{children}</div>
		</div>
	);
}
