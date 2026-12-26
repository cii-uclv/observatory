"use client";

import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui";

import { getAdminUserDisplayName } from "../lib/helpers";
import type { AdminUser } from "../types";

interface DeleteUserDialogProps {
	user: AdminUser;
	currentUserId?: number;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	error?: string | null;
	onConfirm: () => void | Promise<void>;
}

export function DeleteUserDialog({
	user,
	currentUserId,
	open,
	onOpenChange,
	isPending,
	error,
	onConfirm,
}: DeleteUserDialogProps) {
	const isSelf = currentUserId === user.user_id;
	const alreadyInactive = !user.is_active;
	const confirmDisabled = isSelf || alreadyInactive || isPending;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Eliminar usuario</DialogTitle>
					<DialogDescription>
						{isSelf
							? "No puedes eliminar tu propia cuenta desde este panel."
							: alreadyInactive
								? "Este usuario ya se encuentra inactivo por una baja lógica previa."
								: `Se realizará una baja lógica de «${getAdminUserDisplayName(user)}» (${user.username}). La cuenta quedará inactiva y no podrá iniciar sesión, pero sus datos se conservarán para auditoría.`}
					</DialogDescription>
				</DialogHeader>

				{error ? (
					<p className="text-destructive mt-4 text-sm" role="alert">
						{error}
					</p>
				) : null}

				<DialogFooter className="mt-6">
					<DialogClose asChild>
						<Button type="button" variant="outline" disabled={isPending}>
							Cancelar
						</Button>
					</DialogClose>
					<Button
						type="button"
						variant="destructive"
						disabled={confirmDisabled}
						loading={isPending}
						onClick={() => void onConfirm()}
					>
						{isPending ? "Eliminando…" : "Confirmar eliminación"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
