"use client";

import { useEffect, useMemo, useState } from "react";

import { Button, Combobox, Input } from "@/components/ui";
import { getApiErrorMessage } from "@/lib/api";

import { useUserOption, useUserOptions, useUserRoleAssignments } from "../hooks";
import { useRoleAssignmentDraft } from "../hooks/useRoleAssignmentDraft";
import { buildRoleAssignmentPayload } from "../lib/role-assignment";
import type { UserOption } from "../types";

import { RoleAssignmentFields } from "./RoleAssignmentFields";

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
	const [userSearch, setUserSearch] = useState("");
	const [debouncedUserSearch, setDebouncedUserSearch] = useState("");
	const [submitError, setSubmitError] = useState<string | null>(null);
	const draft = useRoleAssignmentDraft();

	useEffect(() => {
		const timer = setTimeout(() => setDebouncedUserSearch(userSearch.trim()), 300);
		return () => clearTimeout(timer);
	}, [userSearch]);

	const usersQuery = useUserOptions(debouncedUserSearch || undefined);
	const effectiveUserId = fixedUserId ? String(fixedUserId) : userId;
	const selectedUserId = Number(effectiveUserId) > 0 ? Number(effectiveUserId) : null;
	const selectedUserQuery = useUserOption(selectedUserId);

	const userOptions = useMemo(() => {
		const options = usersQuery.data ?? [];
		const selected = selectedUserQuery.data;
		if (selected && !options.some((user) => user.user_id === selected.user_id)) {
			return [selected, ...options];
		}
		return options;
	}, [selectedUserQuery.data, usersQuery.data]);

	const userComboboxOptions = useMemo(
		() =>
			userOptions.map((user) => ({
				value: String(user.user_id),
				label: userDisplayName(user),
				description: user.email,
			})),
		[userOptions]
	);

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
				setUserSearch("");
			}
			draft.reset();
			onSuccess?.();
		} catch (assignmentError) {
			setSubmitError(getApiErrorMessage(assignmentError, "No se pudo crear la asignación."));
		}
	}

	const { createAssignment, createAssignmentPending } = useUserRoleAssignments();

	const selectedUser =
		selectedUserQuery.data ?? userOptions.find((u) => u.user_id === selectedUserId);

	return (
		<form onSubmit={handleSubmit} className="space-y-5">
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
						<>
							<Combobox
								id="user_id"
								value={effectiveUserId}
								onChange={setUserId}
								options={userComboboxOptions}
								placeholder={usersQuery.isLoading ? "Cargando usuarios…" : "Seleccionar usuario…"}
								searchPlaceholder="Buscar por nombre, usuario o correo…"
								emptyMessage="No se encontraron usuarios"
								isLoading={usersQuery.isLoading}
								disabled={usersQuery.isLoading}
								clearable
								clearLabel="Quitar selección"
								searchValue={userSearch}
								onSearchChange={setUserSearch}
							/>
							{usersQuery.isError ? (
								<p className="text-destructive text-xs" role="alert">
									No se pudieron cargar los usuarios.
								</p>
							) : null}
						</>
					)}
				</div>
				<div>
					<label htmlFor="expires_at" className="mb-2 block text-sm font-medium">
						Expiración (opcional)
					</label>
					<Input
						id="expires_at"
						type="datetime-local"
						value={draft.expiresAt}
						onChange={(e) => draft.setExpiresAt(e.target.value)}
					/>
					<p className="text-muted-foreground mt-1 text-xs">
						Déjala vacía para una asignación permanente.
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
