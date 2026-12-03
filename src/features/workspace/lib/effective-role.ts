import {
	DEFAULT_PUBLIC_ROLE,
	isInternalRole,
	normalizeWorkspaceRole,
	normalizeWorkspaceRoles,
} from "../const/roles";
import type { WorkspaceRole } from "../types";

/**
 * `sessionStorage` key for the effective role of the current tab.
 *
 * Only UI context lives here; business entities are stored in the shared
 * IndexedDB snapshot. See `docs/interface/13-estrategia-pruebas-roles.md`.
 */
export const EFFECTIVE_ROLE_STORAGE_KEY = "observatorio.rol-efectivo";

export function readStoredEffectiveRole(): WorkspaceRole | null {
	if (typeof window === "undefined") {
		return null;
	}

	try {
		return normalizeWorkspaceRole(window.sessionStorage.getItem(EFFECTIVE_ROLE_STORAGE_KEY));
	} catch {
		return null;
	}
}

export function writeStoredEffectiveRole(role: WorkspaceRole | null): void {
	if (typeof window === "undefined") {
		return;
	}

	try {
		if (role === null) {
			window.sessionStorage.removeItem(EFFECTIVE_ROLE_STORAGE_KEY);
			return;
		}

		window.sessionStorage.setItem(EFFECTIVE_ROLE_STORAGE_KEY, role);
	} catch {
		// Storage can be unavailable (private mode, quota); the role simply
		// falls back to the in-memory state.
	}
}

interface ResolveInitialRoleInput {
	isDemo: boolean;
	realRoles: readonly string[];
	primaryRole?: string | null;
	storedRole?: WorkspaceRole | null;
}

/**
 * Resolves the effective role for the current tab.
 *
 * - Demo mode: a stored role wins (it may simulate any role), otherwise the
 *   first internal role of the real session, otherwise `USR-P`.
 * - Production: only roles the session actually has are valid; `primary_role`
 *   is preferred, then the first internal role, then the first role, then the
 *   public account role.
 */
export function resolveInitialRole({
	isDemo,
	realRoles,
	primaryRole,
	storedRole,
}: ResolveInitialRoleInput): WorkspaceRole {
	const normalized = normalizeWorkspaceRoles(realRoles);
	const primary = normalizeWorkspaceRole(primaryRole);

	if (isDemo) {
		if (storedRole) {
			return storedRole;
		}

		const firstInternal = normalized.find(isInternalRole);
		return firstInternal ?? normalized[0] ?? DEFAULT_PUBLIC_ROLE;
	}

	if (primary && normalized.includes(primary)) {
		return primary;
	}

	const firstInternal = normalized.find(isInternalRole);
	return firstInternal ?? normalized[0] ?? DEFAULT_PUBLIC_ROLE;
}
