"use client";

import { useMemo } from "react";

import type { AccountActor } from "@/features/account";
import { useSession } from "@/features/auth";
import { useEffectiveRole } from "@/features/workspace";

/**
 * Bridges `features/auth` session and `features/workspace` effective role
 * inside the `app` layer so feature modules remain decoupled.
 */
export function useAccountActor(): {
	actor: AccountActor | null;
	isReadOnly: boolean;
} {
	const { session } = useSession();
	const { effectiveRole, realRoles, isReadOnly } = useEffectiveRole();

	const actor = useMemo<AccountActor | null>(() => {
		if (!session) {
			return null;
		}

		const roles = realRoles.length > 0 ? realRoles : [effectiveRole];

		return {
			usuario_id: session.user.user_id,
			nombre_usuario: session.user.username,
			correo_electronico: session.user.email,
			nombres: session.user.first_name,
			apellidos: session.user.last_name,
			roles,
			rol_efectivo: effectiveRole,
			telefono: session.user.phone,
			fecha_nacimiento: session.user.birth_date,
			direccion: session.user.address,
			foto: null,
		};
	}, [effectiveRole, realRoles, session]);

	return { actor, isReadOnly };
}
