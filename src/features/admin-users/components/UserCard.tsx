"use client";

import Link from "next/link";

import { Button, buttonVariants, Card } from "@/components/ui";

import { formatAdminUserDate, getAdminUserDisplayName } from "../lib/helpers";
import type { AdminUser } from "../types";

import { UserStatusBadge } from "./UserStatusBadge";

interface UserCardProps {
	user: AdminUser;
	currentUserId?: number;
	deletePending?: boolean;
	onDelete: (user: AdminUser) => void;
}

export function UserCard({ user, currentUserId, deletePending, onDelete }: UserCardProps) {
	const displayName = getAdminUserDisplayName(user);
	const isSelf = currentUserId === user.user_id;
	const deleteDisabled = !user.is_active || isSelf || deletePending;

	return (
		<Card className="space-y-4 p-4">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<h3 className="truncate text-base font-semibold">{displayName}</h3>
					<p className="text-muted-foreground truncate text-sm">
						{user.username} · {user.email}
					</p>
				</div>
				<UserStatusBadge user={user} />
			</div>

			<div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
				<span>Registro: {formatAdminUserDate(user.date_joined)}</span>
				<span>Último acceso: {formatAdminUserDate(user.last_login)}</span>
			</div>

			<div className="flex flex-wrap gap-2">
				<Link
					href={`/panel/administracion/usuarios/${user.user_id}`}
					className={buttonVariants({ size: "sm", variant: "outline" })}
				>
					Ver / Editar
				</Link>
				<Button
					type="button"
					size="sm"
					variant="destructive"
					disabled={deleteDisabled}
					onClick={() => onDelete(user)}
					title={
						isSelf
							? "No puedes eliminar tu propia cuenta"
							: !user.is_active
								? "El usuario ya está inactivo"
								: undefined
					}
				>
					Eliminar
				</Button>
			</div>
		</Card>
	);
}
