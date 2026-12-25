/**
 * UserCard Component
 */

import { Badge, Card } from "@/components/ui";

import { getUserDisplayName } from "../lib/userUtils";
import type { User } from "../types";

interface UserCardProps {
	user: User;
}

export function UserCard({ user }: UserCardProps) {
	const displayName = getUserDisplayName(user);

	return (
		<Card>
			<div className="flex items-start gap-4">
				<div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
					<span className="text-muted-foreground text-lg font-semibold">
						{displayName.charAt(0).toUpperCase()}
					</span>
				</div>

				<div className="flex-1 space-y-2">
					<div>
						<h3 className="text-lg font-semibold">{displayName}</h3>
						<p className="text-muted-foreground text-sm">
							{user.username} · {user.email}
						</p>
					</div>

					<div className="flex flex-wrap gap-2">
						<Badge variant={user.is_active ? "success" : "warning"}>
							{user.is_active ? "Activo" : "Inactivo"}
						</Badge>
						{user.is_staff ? <Badge variant="outline">Staff</Badge> : null}
						{user.is_superuser ? <Badge variant="outline">Superusuario</Badge> : null}
					</div>
				</div>
			</div>
		</Card>
	);
}
