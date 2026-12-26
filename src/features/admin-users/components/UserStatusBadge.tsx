import { Badge } from "@/components/ui";

import type { AdminUser } from "../types";

interface UserStatusBadgeProps {
	user: Pick<AdminUser, "is_active" | "is_staff" | "is_superuser">;
}

export function UserStatusBadge({ user }: UserStatusBadgeProps) {
	return (
		<div className="flex flex-wrap gap-1.5">
			<Badge variant={user.is_active ? "success" : "warning"} size="sm">
				{user.is_active ? "Activo" : "Inactivo"}
			</Badge>
			{user.is_staff ? (
				<Badge variant="outline" size="sm">
					Staff
				</Badge>
			) : null}
			{user.is_superuser ? (
				<Badge variant="outline" size="sm">
					Superusuario
				</Badge>
			) : null}
		</div>
	);
}
