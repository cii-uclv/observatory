import { Badge } from "@/components/ui";

import { ESTADOS_SOLICITUD_ROL } from "../const/estados";
import type { EstadoSolicitudRol } from "../types";

interface EstadoSolicitudRolBadgeProps {
	estado: EstadoSolicitudRol;
}

export function EstadoSolicitudRolBadge({ estado }: EstadoSolicitudRolBadgeProps) {
	const meta = ESTADOS_SOLICITUD_ROL[estado];

	return (
		<Badge variant={meta.tone} size="sm">
			{meta.label}
		</Badge>
	);
}
