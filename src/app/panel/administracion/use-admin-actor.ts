"use client";

import { useMemo } from "react";

import { useSession } from "@/features/auth";
import type { RolesAdminActor } from "@/features/roles-admin";
import { useEffectivePermissions } from "@/features/workspace";

/**
 * Bridges `features/auth` session and `features/workspace` effective
 * role/permissions inside the `app` layer so feature modules remain decoupled.
 */
export function useAdminActor(): {
	actor: RolesAdminActor | null;
	isReadOnly: boolean;
	canManageRoles: boolean;
	canManageCatalogs: boolean;
} {
	const { session } = useSession();
	const { effectiveRole, isReadOnly, canPerform } = useEffectivePermissions();

	const actor = useMemo<RolesAdminActor | null>(() => {
		if (!session) {
			return null;
		}

		return {
			usuario_id: session.user.user_id,
			nombre_usuario: session.user.username,
			rol_efectivo: effectiveRole,
			is_read_only: isReadOnly,
		};
	}, [effectiveRole, isReadOnly, session]);

	return {
		actor,
		isReadOnly,
		canManageRoles: canPerform("roles:gestionar"),
		canManageCatalogs: canPerform("catalogos:gestionar"),
	};
}
