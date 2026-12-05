"use client";

import type { ReactNode } from "react";

import { AccountSubnav } from "@/features/account";
import { PageHeader, RoleBadge, useEffectiveRole } from "@/features/workspace";

export default function MiCuentaLayout({ children }: { children: ReactNode }) {
	const { effectiveRole } = useEffectiveRole();

	return (
		<div className="space-y-6">
			<PageHeader
				title="Mi cuenta"
				description="Gestiona tus datos personales, la seguridad de tu acceso y tus preferencias de notificación."
				meta={
					<>
						<span>Rol activo:</span>
						<RoleBadge role={effectiveRole} />
					</>
				}
			/>

			<AccountSubnav />

			<div>{children}</div>
		</div>
	);
}
