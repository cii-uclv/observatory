import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui";

import type { WorkspaceRole } from "../types";

export function DemoModeBadge({ role }: { role: WorkspaceRole }) {
	return (
		<Badge variant="warning" size="sm" className="gap-1.5">
			<FlaskConical className="size-3.5" aria-hidden="true" />
			Modo prueba · Rol simulado: {role}
		</Badge>
	);
}
