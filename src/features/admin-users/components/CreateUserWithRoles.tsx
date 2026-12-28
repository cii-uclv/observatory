"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useQueryClient } from "@tanstack/react-query";

import { Alert, Button, buttonVariants } from "@/components/ui";
import {
	buildRoleAssignmentPayload,
	DEFAULT_CREATE_ASSIGNMENT_REASON,
	RoleAssignmentFields,
	useRoleAssignmentDraft,
	type UserRoleAssignmentCreate,
	useUserRoleAssignments,
	validateRoleAssignment,
} from "@/features/user-roles";
import { getApiErrorMessage } from "@/lib/api";

import { ADMIN_USERS_QUERY_KEY } from "../const/query-keys";
import { useCreateAdminUser } from "../hooks/useAdminUsers";
import { getAdminUserDisplayName, toCreateAdminUserInput } from "../lib/helpers";
import type { AdminUser, AdminUserFormValues } from "../types";

import { UserForm } from "./UserForm";

interface PartialCreation {
	user: AdminUser;
	payload: UserRoleAssignmentCreate | null;
}

export function CreateUserWithRoles() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const createMutation = useCreateAdminUser();
	const { createAssignment, createAssignmentPending } = useUserRoleAssignments();
	const draft = useRoleAssignmentDraft({ initialReason: DEFAULT_CREATE_ASSIGNMENT_REASON });
	const [partial, setPartial] = useState<PartialCreation | null>(null);
	const [assignmentError, setAssignmentError] = useState<string | null>(null);

	function goToUser(userId: number) {
		void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
		router.push(`/panel/administracion/usuarios/${userId}`);
	}

	async function handleCreate(values: AdminUserFormValues) {
		const created = await createMutation.mutateAsync(toCreateAdminUserInput(values));
		const { payload, error } = buildRoleAssignmentPayload(draft, created.user_id, {
			requireRoles: false,
		});

		if (error) {
			setPartial({ user: created, payload: null });
			setAssignmentError(error);
			return;
		}

		if (!payload) {
			goToUser(created.user_id);
			return;
		}

		try {
			await createAssignment(payload);
			goToUser(created.user_id);
		} catch (assignmentFailure) {
			setPartial({ user: created, payload });
			setAssignmentError(
				getApiErrorMessage(assignmentFailure, "No se pudo asignar el rol inicial.")
			);
		}
	}

	async function handleRetry() {
		if (!partial?.payload) return;
		setAssignmentError(null);
		try {
			await createAssignment(partial.payload);
			goToUser(partial.user.user_id);
		} catch (retryError) {
			setAssignmentError(getApiErrorMessage(retryError, "No se pudo asignar el rol inicial."));
		}
	}

	if (partial) {
		return (
			<div className="space-y-4">
				<div>
					<h2 className="text-lg font-semibold">Usuario creado</h2>
					<p className="text-muted-foreground mt-1 text-sm">
						{getAdminUserDisplayName(partial.user)} ({partial.user.username}) fue creado
						correctamente, pero no se pudo asignar el rol inicial.
					</p>
				</div>

				{assignmentError ? (
					<Alert variant="destructive">
						<p>{assignmentError}</p>
					</Alert>
				) : null}

				<div className="flex flex-wrap gap-2">
					{partial.payload ? (
						<Button
							type="button"
							loading={createAssignmentPending}
							onClick={() => void handleRetry()}
						>
							{createAssignmentPending ? "Reintentando…" : "Reintentar asignación"}
						</Button>
					) : null}
					<Button type="button" variant="outline" onClick={() => goToUser(partial.user.user_id)}>
						Ir al usuario
					</Button>
					<Link
						href="/panel/administracion/usuarios"
						className={buttonVariants({ variant: "ghost" })}
					>
						Volver a usuarios
					</Link>
				</div>

				<p className="text-muted-foreground text-xs">
					El usuario ya existe; reintentar solo repite la asignación de roles sin crear otra cuenta.
				</p>
			</div>
		);
	}

	return (
		<UserForm
			mode="create"
			cancelHref="/panel/administracion/usuarios"
			onSubmit={handleCreate}
			validateBeforeSubmit={() => validateRoleAssignment(draft, { requireRoles: false })}
		>
			<section className="border-border space-y-4 border-t pt-6">
				<div>
					<h3 className="text-base font-semibold">
						Asignación inicial de rol <span className="text-muted-foreground">(opcional)</span>
					</h3>
					<p className="text-muted-foreground text-sm">
						Selecciona los roles que tendrá el nuevo usuario. Si no seleccionas ninguno, podrás
						asignarlos después desde su detalle.
					</p>
				</div>
				<RoleAssignmentFields draft={draft} />
			</section>
		</UserForm>
	);
}
