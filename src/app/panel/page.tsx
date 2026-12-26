"use client";

import { useSession } from "@/features/auth";
import { PageHeader, RoleBadge, RoleDashboard, useEffectiveRole } from "@/features/workspace";

export default function PanelPage() {
	const { effectiveRole } = useEffectiveRole();
	const { session } = useSession();
	const userName = session?.user.first_name || session?.user.username || "";

	return (
		<div className="space-y-6">
			<PageHeader
				title={userName ? `Hola, ${userName}` : "Panel"}
				description="Consulta el alcance de tu rol, los datos de tu cuenta y los accesos disponibles."
				meta={
					<>
						<span>Rol activo:</span>
						<RoleBadge role={effectiveRole} />
					</>
				}
			/>

			<RoleDashboard />
		</div>
	);
}
