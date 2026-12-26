import {
	DEFAULT_PUBLIC_ROLE,
	isInternalRole,
	normalizeWorkspaceRole,
	normalizeWorkspaceRoles,
} from "../const/roles";
import type { WorkspaceRole } from "../types";

interface ResolveInitialRoleInput {
	realRoles: readonly string[];
	primaryRole?: string | null;
}

export function resolveInitialRole({
	realRoles,
	primaryRole,
}: ResolveInitialRoleInput): WorkspaceRole {
	const normalized = normalizeWorkspaceRoles(realRoles);
	const primary = normalizeWorkspaceRole(primaryRole);

	if (primary && normalized.includes(primary)) {
		return primary;
	}

	const firstInternal = normalized.find(isInternalRole);
	return firstInternal ?? normalized[0] ?? DEFAULT_PUBLIC_ROLE;
}
