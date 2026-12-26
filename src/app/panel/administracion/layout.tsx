"use client";

import type { ReactNode } from "react";

import { PageHeader, RoleBadge, useEffectiveRole } from "@/features/workspace";

import { AdminSubnav } from "./AdminSubnav";

export default function AdministracionLayout({ children }: { children: ReactNode }) {
	const { effectiveRole } = useEffectiveRole();

	return (
		<div className="space-y-6">
			<PageHeader
				title="Administración"
				description="Gestiona roles, permisos, asignaciones y usuarios del Observatorio."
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
