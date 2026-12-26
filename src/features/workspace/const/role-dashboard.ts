import { SYSTEM_ROLES } from "@/features/roles/const/system-roles";
import type { SystemRole } from "@/features/roles/types";

import type { WorkspaceRole } from "../types";

import { normalizeWorkspaceRole } from "./roles";

export function getSystemRoleForWorkspaceRole(role: WorkspaceRole): SystemRole | undefined {
	return SYSTEM_ROLES.find((entry) => normalizeWorkspaceRole(entry.code) === role);
}
