import { Badge } from "@/components/ui";

import { getWorkspaceRoleLabel } from "../const/roles";
import type { WorkspaceRole } from "../types";

interface RoleBadgeProps {
	role: WorkspaceRole;
	showCode?: boolean;
	tone?: "default" | "warning" | "outline";
}

export function RoleBadge({ role, showCode = true, tone = "outline" }: RoleBadgeProps) {
	const label = getWorkspaceRoleLabel(role);
	const variant = tone === "default" ? "default" : tone === "warning" ? "warning" : "outline";

	return (
		<Badge variant={variant} size="md" className="whitespace-nowrap">
			{showCode ? `${label} · ${role}` : label}
		</Badge>
	);
}
