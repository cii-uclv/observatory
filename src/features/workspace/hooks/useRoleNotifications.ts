"use client";

import { useEffect, useState } from "react";

import { getMockDb, type Notificacion, onMockDbChange } from "@/lib/mock";

import type { WorkspaceRole } from "../types";

export interface RoleNotifications {
	items: Notificacion[];
	total: number;
	unread: number;
}

function readNotifications(role: WorkspaceRole): RoleNotifications {
	const items = getMockDb()
		.notificaciones.filter((item) => item.destinatario_rol === role)
		.sort((left, right) => right.fecha_creacion.localeCompare(left.fecha_creacion));

	return {
		items: items.slice(0, 5),
		total: items.length,
		unread: items.filter((item) => !item.leida).length,
	};
}

/**
 * Lightweight notification feed for the topbar bell (S12 builds the full
 * inbox screen). Reads the shared mock snapshot for the effective role.
 */
export function useRoleNotifications(role: WorkspaceRole): RoleNotifications {
	const [state, setState] = useState<RoleNotifications>({ items: [], total: 0, unread: 0 });

	useEffect(() => {
		const update = () => setState(readNotifications(role));

		update();
		return onMockDbChange(update);
	}, [role]);

	return state;
}
