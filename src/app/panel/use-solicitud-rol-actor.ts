"use client";

import { useMemo } from "react";

import { useSession } from "@/features/auth";
import type { SolicitudRolActor } from "@/features/solicitudes-rol";
import { useEffectivePermissions } from "@/features/workspace";

/**
 * Bridges `features/auth` session and `features/workspace` effective role
 * inside the `app` layer so the solicitudes-rol feature stays decoupled.
 */
export function useSolicitudRolActor(): {
	actor: SolicitudRolActor | null;
	isReadOnly: boolean;
	canResolve: boolean;
} {
	const { session } = useSession();
	const { effectiveRole, isReadOnly, canPerform } = useEffectivePermissions();

	const actor = useMemo<SolicitudRolActor | null>(() => {
		if (!session) {
			return null;
		}

		return {
			usuario_id: session.user.user_id,
			nombre_usuario: session.user.username,
			correo_electronico: session.user.email,
			nombres: session.user.first_name,
			apellidos: session.user.last_name,
			rol_efectivo: effectiveRole,
			is_read_only: isReadOnly,
		};
	}, [effectiveRole, isReadOnly, session]);

	return {
		actor,
		isReadOnly,
		canResolve: canPerform("solicitudes_rol:resolver"),
	};
}
