"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui";

import { formatAdminUserDate, getAdminUserDisplayName } from "../lib/helpers";
import type { AdminUser } from "../types";

import { UserStatusBadge } from "./UserStatusBadge";

interface UserTableProps {
	users: AdminUser[];
	currentUserId?: number;
	deletePending?: boolean;
	onDelete: (user: AdminUser) => void;
}

export function UserTable({ users, currentUserId, deletePending, onDelete }: UserTableProps) {
	return (
		<div className="overflow-x-auto">
			<table className="w-full text-sm">
				<thead>
					<tr className="text-muted-foreground border-b text-left">
						<th className="pr-4 pb-3">Usuario</th>
						<th className="pr-4 pb-3">Estado</th>
						<th className="hidden pr-4 pb-3 lg:table-cell">Registro</th>
						<th className="hidden pr-4 pb-3 xl:table-cell">Último acceso</th>
						<th className="pb-3 text-right">Acciones</th>
					</tr>
				</thead>
				<tbody>
					{users.map((user) => {
						const isSelf = currentUserId === user.user_id;
						const deleteDisabled = !user.is_active || isSelf || deletePending;
						return (
							<tr key={user.user_id} className="border-b align-top last:border-b-0">
								<td className="py-3 pr-4">
									<div className="font-medium">{getAdminUserDisplayName(user)}</div>
									<div className="text-muted-foreground text-xs">
										{user.username} · {user.email}
									</div>
								</td>
								<td className="py-3 pr-4">
									<UserStatusBadge user={user} />
								</td>
								<td className="hidden py-3 pr-4 lg:table-cell">
									{formatAdminUserDate(user.date_joined)}
								</td>
								<td className="hidden py-3 pr-4 xl:table-cell">
									{formatAdminUserDate(user.last_login)}
								</td>
								<td className="py-3 text-right">
									<div className="flex justify-end gap-2">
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
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
