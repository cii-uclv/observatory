"use client";

import { useState } from "react";

import { Button, Input } from "@/components/ui";
import { getApiErrorMessage } from "@/lib/api";

import { useUserOption, useUserRoleAssignments } from "../hooks";
import { useRoleAssignmentDraft } from "../hooks/useRoleAssignmentDraft";
import { buildRoleAssignmentPayload } from "../lib/role-assignment";
import type { UserOption } from "../types";

import { ExpirationDateTimeField } from "./ExpirationDateTimeField";
import { RoleAssignmentFields } from "./RoleAssignmentFields";
import { UserSearchSelect } from "./UserSearchSelect";

function userDisplayName(user: UserOption): string {
	const fullName = `${user.first_name} ${user.last_name}`.trim();
	return fullName ? `${fullName} (${user.username})` : user.username;
}

interface UserRoleFormProps {
	onSuccess?: () => void;
	fixedUserId?: number;
}

export function UserRoleForm({ onSuccess, fixedUserId }: UserRoleFormProps = {}) {
	const [userId, setUserId] = useState(fixedUserId ? String(fixedUserId) : "");
	const [selectedPreview, setSelectedPreview] = useState<UserOption | null>(null);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const draft = useRoleAssignmentDraft({ onChange: () => setSubmitError(null) });

	const effectiveUserId = fixedUserId ? String(fixedUserId) : userId;
	const selectedUserId = Number(effectiveUserId) > 0 ? Number(effectiveUserId) : null;
	const selectedUserQuery = useUserOption(selectedUserId);
	const selectedUser = selectedUserQuery.data ?? selectedPreview;

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setSubmitError(null);

		const parsedUserId = Number(effectiveUserId);
		if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
			setSubmitError("Debe seleccionar un usuario válido.");
			return;
		}

		const { payload, error } = buildRoleAssignmentPayload(draft, parsedUserId, {
			requireRoles: true,
		});
		if (error || !payload) {
			setSubmitError(error ?? "Seleccione al menos un rol.");
			return;
		}

		try {
			await createAssignment(payload);
			if (!fixedUserId) {
				setUserId("");
				setSelectedPreview(null);
			}
			draft.reset();
			onSuccess?.();
		} catch (assignmentError) {
			setSubmitError(getApiErrorMessage(assignmentError, "No se pudo crear la asignación."));
		}
	}

	const { createAssignment, createAssignmentPending } = useUserRoleAssignments();

	return (
		<form onSubmit={handleSubmit} className="space-y-5" noValidate>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div className="space-y-2">
					<label htmlFor="user_id" className="block text-sm font-medium">
						Usuario
					</label>
					{fixedUserId ? (
						<Input
							id="user_id"
							value={
								selectedUser
									? userDisplayName(selectedUser)
									: selectedUserQuery.isLoading
										? "Cargando usuario…"
										: `Usuario #${fixedUserId}`
							}
							disabled
							readOnly
						/>
					) : (
						<UserSearchSelect
							id="user_id"
							selectedUser={selectedUser ?? null}
							onSelect={(user) => {
								setSubmitError(null);
								setSelectedPreview(user);
								setUserId(user ? String(user.user_id) : "");
							}}
						/>
					)}
				</div>
				<div>
					<label htmlFor="expires_at" className="mb-2 block text-sm font-medium">
						Expiración (opcional)
					</label>
					<ExpirationDateTimeField
						id="expires_at"
						value={draft.expiresAt}
						onChange={draft.setExpiresAt}
					/>
					<p className="text-muted-foreground mt-1 text-xs">
						Déjala vacía para una asignación permanente. Al elegir un día se asigna 23:59 por
						defecto.
					</p>
				</div>
			</div>

			<RoleAssignmentFields draft={draft} showExpiresAt={false} />

			{submitError && (
				<p className="text-destructive text-sm" role="alert">
					{submitError}
				</p>
			)}

			<Button type="submit" disabled={createAssignmentPending}>
				{createAssignmentPending ? "Creando…" : "Crear asignación"}
			</Button>
		</form>
	);
}
