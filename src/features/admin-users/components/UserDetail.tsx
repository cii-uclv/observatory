"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Alert, Button, buttonVariants, Card, Skeleton } from "@/components/ui";
import { ApiError, getApiErrorMessage } from "@/lib/api";

import { useAdminUser, useDeleteAdminUser, useUpdateAdminUser } from "../hooks/useAdminUsers";
import {
	formatAdminUserDateTime,
	getAdminUserDisplayName,
	toUpdateAdminUserInput,
} from "../lib/helpers";
import type { AdminUserFormValues } from "../types";

import { DeleteUserDialog } from "./DeleteUserDialog";
import { UserForm } from "./UserForm";
import { UserRolesPanel } from "./UserRolesPanel";
import { UserStatusBadge } from "./UserStatusBadge";

interface UserDetailProps {
	userId: number | null;
	currentUserId?: number;
}

function BackToUsers() {
	return (
		<Link
			href="/panel/administracion/usuarios"
			className="text-muted-foreground hover:text-foreground text-sm"
		>
			← Volver a usuarios
		</Link>
	);
}

function UserNotFound() {
	return (
		<Card className="mx-auto max-w-lg p-8 text-center">
			<h1 className="text-xl font-semibold">Usuario no encontrado</h1>
			<p className="text-muted-foreground mt-2 text-sm">
				El usuario solicitado no existe o no está disponible.
			</p>
			<Link
				href="/panel/administracion/usuarios"
				className={buttonVariants({ size: "sm", variant: "outline", className: "mt-5" })}
			>
				Volver a usuarios
			</Link>
		</Card>
	);
}

export function UserDetail({ userId, currentUserId }: UserDetailProps) {
	const router = useRouter();
	const [feedback, setFeedback] = useState<string | null>(null);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [deleteError, setDeleteError] = useState<string | null>(null);

	const userQuery = useAdminUser(userId);
	const updateMutation = useUpdateAdminUser();
	const deleteMutation = useDeleteAdminUser();

	if (userId === null || userId <= 0) {
		return (
			<div className="space-y-5">
				<BackToUsers />
				<UserNotFound />
			</div>
		);
	}

	if (userQuery.isLoading) {
		return (
			<div className="space-y-5" aria-busy="true" aria-label="Cargando usuario">
				<BackToUsers />
				<Skeleton className="h-20 w-full max-w-xl" />
				<Card className="p-5">
					<Skeleton className="h-64 w-full" />
				</Card>
			</div>
		);
	}

	if (userQuery.isError) {
		const isNotFound = userQuery.error instanceof ApiError && userQuery.error.status === 404;
		return (
			<div className="space-y-5">
				<BackToUsers />
				{isNotFound ? (
					<UserNotFound />
				) : (
					<Card className="space-y-3 p-5">
						<Alert variant="destructive">
							{getApiErrorMessage(userQuery.error, "No se pudo cargar el usuario.")}
						</Alert>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={() => void userQuery.refetch()}
						>
							Reintentar
						</Button>
					</Card>
				)}
			</div>
		);
	}

	const user = userQuery.data;
	if (!user) {
		return (
			<div className="space-y-5">
				<BackToUsers />
				<UserNotFound />
			</div>
		);
	}

	const targetUser = user;
	const isSelf = currentUserId === targetUser.user_id;
	const deleteDisabled = isSelf || !targetUser.is_active;

	async function handleUpdate(values: AdminUserFormValues) {
		await updateMutation.mutateAsync({
			id: targetUser.user_id,
			data: toUpdateAdminUserInput(values),
		});
		setFeedback("Usuario actualizado correctamente.");
	}

	async function confirmDelete() {
		setDeleteError(null);
		try {
			await deleteMutation.mutateAsync(targetUser.user_id);
			router.replace("/panel/administracion/usuarios");
		} catch (error) {
			setDeleteError(getApiErrorMessage(error, "No se pudo eliminar el usuario."));
		}
	}

	return (
		<div className="space-y-5">
			<BackToUsers />

			<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div className="min-w-0 space-y-2">
					<h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
						{getAdminUserDisplayName(user)}
					</h1>
					<p className="text-muted-foreground text-sm">
						{user.username} · {user.email}
					</p>
					<UserStatusBadge user={user} />
					<p className="text-muted-foreground text-xs">
						Registro: {formatAdminUserDateTime(user.date_joined)} · Último acceso:{" "}
						{formatAdminUserDateTime(user.last_login)}
					</p>
				</div>
				<Button
					type="button"
					variant="destructive"
					size="sm"
					disabled={deleteDisabled}
					onClick={() => {
						setDeleteError(null);
						setDeleteOpen(true);
					}}
					title={
						isSelf
							? "No puedes eliminar tu propia cuenta"
							: !user.is_active
								? "El usuario ya está inactivo"
								: undefined
					}
				>
					Eliminar usuario
				</Button>
			</div>

			{feedback ? (
				<Alert variant="success">
					<p role="status">{feedback}</p>
				</Alert>
			) : null}

			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">Editar usuario</h2>
				<UserForm
					key={`${user.user_id}-${user.updated_at ?? "initial"}`}
					mode="edit"
					initialData={user}
					cancelHref="/panel/administracion/usuarios"
					onSubmit={handleUpdate}
				/>
			</Card>

			<Card className="p-5">
				<UserRolesPanel userId={user.user_id} />
			</Card>

			{deleteOpen ? (
				<DeleteUserDialog
					user={user}
					currentUserId={currentUserId}
					open={deleteOpen}
					onOpenChange={(open) => {
						setDeleteOpen(open);
						if (!open) setDeleteError(null);
					}}
					isPending={deleteMutation.isPending}
					error={deleteError}
					onConfirm={confirmDelete}
				/>
			) : null}
		</div>
	);
}
