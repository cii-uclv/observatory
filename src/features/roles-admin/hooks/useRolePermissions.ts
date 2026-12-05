"use client";

import { useMemo, useSyncExternalStore } from "react";

import { getMockDb, onMockDbChange } from "@/lib/mock";

/**
 * Resolves the sorted permission codes granted to a role in the mock DB.
 * Returns an empty list if the role does not exist or is inactive.
 */
export function getRolePermissionCodes(roleCode: string): string[] {
	const db = getMockDb();
	const normalized = roleCode.trim().toUpperCase();
	const rol = db.roles.find((item) => item.codigo.toUpperCase() === normalized);
	if (!rol || !rol.activo) {
		return [];
	}

	return db.rol_permisos
		.filter((entry) => entry.rol.toUpperCase() === normalized)
		.map((entry) => entry.permiso)
		.sort();
}

function getPermissionsSignature(roleCode: string): string {
	return getRolePermissionCodes(roleCode).join("|");
}

function subscribeMockDb(listener: () => void): () => void {
	return onMockDbChange(() => {
		listener();
	});
}

export interface RolePermissionsResult {
	permissions: string[];
	permissionSet: ReadonlySet<string>;
	hasPermission: (code: string) => boolean;
	hasAnyPermission: (codes: readonly string[]) => boolean;
	hasAllPermissions: (codes: readonly string[]) => boolean;
}

/**
 * Reactive hook to inspect the fine-grained `recurso:accion` permissions of a
 * given role in the mock store. Updates immediately when `rol_permisos` changes.
 */
export function useRolePermissions(roleCode: string): RolePermissionsResult {
	const signature = useSyncExternalStore(
		subscribeMockDb,
		() => getPermissionsSignature(roleCode),
		() => getPermissionsSignature(roleCode)
	);

	return useMemo(() => {
		const permissions = signature ? signature.split("|") : [];
		const permissionSet = new Set(permissions);

		return {
			permissions,
			permissionSet,
			hasPermission: (code: string) => permissionSet.has(code),
			hasAnyPermission: (codes: readonly string[]) => codes.some((code) => permissionSet.has(code)),
			hasAllPermissions: (codes: readonly string[]) =>
				codes.every((code) => permissionSet.has(code)),
		};
	}, [signature]);
}
