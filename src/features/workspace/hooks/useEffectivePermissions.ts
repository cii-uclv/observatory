"use client";

import { useMemo, useSyncExternalStore } from "react";

import { getMockDb, onMockDbChange } from "@/lib/mock";

import type { WorkspaceRole } from "../types";

import { useEffectiveRole } from "./useEffectiveRole";

/**
 * Resolves the sorted fine-grained `recurso:accion` permissions for a workspace
 * role from the mock database. Inactive roles resolve to an empty set.
 */
export function getPermissionsForRole(role: WorkspaceRole): ReadonlySet<string> {
	const db = getMockDb();
	const entry = db.roles.find((item) => item.codigo === role);
	if (!entry || !entry.activo) {
		return new Set<string>();
	}

	return new Set(db.rol_permisos.filter((item) => item.rol === role).map((item) => item.permiso));
}

function getRolePermissionsSignature(role: WorkspaceRole): string {
	return Array.from(getPermissionsForRole(role)).sort().join("|");
}

function subscribeMockDb(listener: () => void): () => void {
	return onMockDbChange(() => {
		listener();
	});
}

export interface EffectivePermissionsResult {
	effectiveRole: WorkspaceRole;
	isReadOnly: boolean;
	permissions: string[];
	permissionSet: ReadonlySet<string>;
	hasPermission: (code: string) => boolean;
	hasAnyPermission: (codes: readonly string[]) => boolean;
	hasAllPermissions: (codes: readonly string[]) => boolean;
	/**
	 * True only if the effective role holds the permission AND is not in
	 * read-only mode (`SIS-O`). Useful for gating mutation buttons in the UI.
	 */
	canPerform: (code: string) => boolean;
}

/**
 * UI permission hook bound to the active effective role and the live mock
 * `rol_permisos` store. Re-renders automatically when ADM-S edits role
 * permissions in UI-ADM-04.
 *
 * Remember RN-11: the UI hides/disables controls for UX, while repositories
 * and the backend remain the final authorization authority.
 */
export function useEffectivePermissions(): EffectivePermissionsResult {
	const { effectiveRole, isReadOnly } = useEffectiveRole();

	const signature = useSyncExternalStore(
		subscribeMockDb,
		() => getRolePermissionsSignature(effectiveRole),
		() => getRolePermissionsSignature(effectiveRole)
	);

	return useMemo(() => {
		const permissions = signature ? signature.split("|") : [];
		const permissionSet = new Set(permissions);

		return {
			effectiveRole,
			isReadOnly,
			permissions,
			permissionSet,
			hasPermission: (code: string) => permissionSet.has(code),
			hasAnyPermission: (codes: readonly string[]) => codes.some((code) => permissionSet.has(code)),
			hasAllPermissions: (codes: readonly string[]) =>
				codes.every((code) => permissionSet.has(code)),
			canPerform: (code: string) => !isReadOnly && permissionSet.has(code),
		};
	}, [effectiveRole, isReadOnly, signature]);
}
