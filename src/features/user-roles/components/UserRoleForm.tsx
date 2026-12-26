"use client";

import { useEffect, useMemo, useState } from "react";

import { Button, Checkbox, Combobox, Input, Select, Textarea } from "@/components/ui";

import { useRoleOptions, useUserOption, useUserOptions, useUserRoleAssignments } from "../hooks";
import type {
	ProfileInputPayload,
	ProfileRoleCode,
	RoleCode,
	RoleProfilesInput,
	UserOption,
	UserRoleAssignmentCreate,
} from "../types";

const PROFILE_ROLE_CODES: { code: ProfileRoleCode; label: string }[] = [
	{ code: "DIR-E", label: "Directivo (DIR-E)" },
	{ code: "ANA-S", label: "Analista (ANA-S)" },
	{ code: "INV-E", label: "Investigador Externo (INV-E)" },
	{ code: "GES-I", label: "Gestor de Información (GES-I)" },
	{ code: "ESP-T", label: "Especialista Temático (ESP-T)" },
	{ code: "COM-C", label: "Comunicador de Ciencia (COM-C)" },
];

function isProfileRoleCode(code: RoleCode): code is ProfileRoleCode {
	return PROFILE_ROLE_CODES.some((item) => item.code === code);
}

function isPastDateTime(value: string): boolean {
	return new Date(value).getTime() <= Date.now();
}

function userDisplayName(user: UserOption): string {
	const fullName = `${user.first_name} ${user.last_name}`.trim();
	return fullName ? `${fullName} (${user.username})` : user.username;
}

interface UserRoleFormProps {
	onSuccess?: () => void;
	fixedUserId?: number;
}

function emptyProfile(code: RoleCode): ProfileInputPayload {
	switch (code) {
		case "DIR-E":
			return { level: "" };
		case "ANA-S":
			return { analyst_type: "tecnico", specialty: "" };
		case "INV-E":
			return { institution: "", academic_degree: "" };
		case "GES-I":
			return {
				managed_taxonomies: [],
				assigned_sources: [],
				normalization_level: "",
			};
		case "COM-C":
			return { editorial_lines: "", validation_level: "" };
		case "ESP-T":
		case "ADM-S":
			return {};
		default:
			return {};
	}
}

export function UserRoleForm({ onSuccess, fixedUserId }: UserRoleFormProps = {}) {
	const [userId, setUserId] = useState(fixedUserId ? String(fixedUserId) : "");
	const [userSearch, setUserSearch] = useState("");
	const [debouncedUserSearch, setDebouncedUserSearch] = useState("");
	const [selectedRoles, setSelectedRoles] = useState<RoleCode[]>([]);
	const [profiles, setProfiles] = useState<Partial<Record<RoleCode, ProfileInputPayload>>>({});
	const [expiresAt, setExpiresAt] = useState("");
	const [assignmentReason, setAssignmentReason] = useState("");
	const [submitError, setSubmitError] = useState<string | null>(null);

	useEffect(() => {
		const timer = setTimeout(() => setDebouncedUserSearch(userSearch.trim()), 300);
		return () => clearTimeout(timer);
	}, [userSearch]);

	const usersQuery = useUserOptions(debouncedUserSearch || undefined);
	const effectiveUserId = fixedUserId ? String(fixedUserId) : userId;
	const selectedUserId = Number(effectiveUserId) > 0 ? Number(effectiveUserId) : null;
	const selectedUserQuery = useUserOption(selectedUserId);
	const rolesQuery = useRoleOptions({ assignableOnly: true });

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

	const roleOptions = rolesQuery.data ?? [];

	function toggleRole(code: RoleCode) {
		setSelectedRoles((prev) => {
			if (prev.includes(code)) {
				setProfiles((current) => {
					const next = { ...current };
					delete next[code];
					return next;
				});
				return prev.filter((item) => item !== code);
			}
			setProfiles((current) => ({ ...current, [code]: emptyProfile(code) }));
			return [...prev, code];
		});
	}

	function updateProfileField(code: RoleCode, patch: Record<string, unknown>) {
		setProfiles((prev) => ({
			...prev,
			[code]: { ...(prev[code] ?? {}), ...patch } as ProfileInputPayload,
		}));
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setSubmitError(null);

		const parsedUserId = Number(effectiveUserId);
		if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
			setSubmitError("Debe seleccionar un usuario válido.");
			return;
		}
		if (selectedRoles.length === 0) {
			setSubmitError("Seleccione al menos un rol.");
			return;
		}
		if (assignmentReason.trim().length < 10) {
			setSubmitError("La razón de asignación debe tener al menos 10 caracteres.");
			return;
		}
		if (expiresAt && isPastDateTime(expiresAt)) {
			setSubmitError("La fecha de expiración debe ser futura.");
			return;
		}

		const roleProfiles: RoleProfilesInput = {};
		for (const code of selectedRoles) {
			let profile = profiles[code] ?? emptyProfile(code);
			if (code === "GES-I") {
				try {
					const source = profile as {
						managed_taxonomies?: unknown;
						assigned_sources?: unknown;
						normalization_level?: string | null;
					};
					profile = {
						managed_taxonomies:
							typeof source.managed_taxonomies === "string"
								? JSON.parse(source.managed_taxonomies)
								: (source.managed_taxonomies ?? []),
						assigned_sources:
							typeof source.assigned_sources === "string"
								? JSON.parse(source.assigned_sources)
								: (source.assigned_sources ?? []),
						normalization_level: source.normalization_level ?? null,
					};
				} catch {
					setSubmitError("Las taxonomías y fuentes de GES-I deben ser JSON válido.");
					return;
				}
			}
			roleProfiles[code] = profile;
		}

		const payload: UserRoleAssignmentCreate = {
			user_id: parsedUserId,
			role_profiles: roleProfiles,
			expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
			assignment_reason: assignmentReason.trim(),
		};

		try {
			await createAssignment(payload);
			if (!fixedUserId) {
				setUserId("");
				setUserSearch("");
			}
			setSelectedRoles([]);
			setProfiles({});
			setExpiresAt("");
			setAssignmentReason("");
			onSuccess?.();
		} catch (error) {
			setSubmitError(error instanceof Error ? error.message : "No se pudo crear la asignación.");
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
						value={expiresAt}
						onChange={(e) => setExpiresAt(e.target.value)}
					/>
					<p className="text-muted-foreground mt-1 text-xs">
						Déjala vacía para una asignación permanente.
					</p>
				</div>
			</div>

			<fieldset>
				<legend className="mb-2 text-sm font-medium">Roles a asignar</legend>
				{rolesQuery.isLoading ? (
					<p className="text-muted-foreground text-sm">Cargando roles…</p>
				) : null}
				{rolesQuery.isError ? (
					<p className="text-destructive text-sm" role="alert">
						No se pudieron cargar los roles asignables.
					</p>
				) : null}
				{!rolesQuery.isLoading && !rolesQuery.isError ? (
					<div className="flex flex-wrap gap-4">
						{roleOptions.map((role) => {
							const code = role.code as RoleCode;
							return (
								<Checkbox
									key={role.role_id}
									checked={selectedRoles.includes(code)}
									onChange={() => toggleRole(code)}
									label={
										<span>
											<span className="font-mono text-xs font-semibold">{role.code}</span> —{" "}
											{role.full_name}
										</span>
									}
								/>
							);
						})}
						{roleOptions.length === 0 ? (
							<p className="text-muted-foreground text-sm">
								No hay roles activos y asignables disponibles.
							</p>
						) : null}
					</div>
				) : null}
			</fieldset>

			{selectedRoles.map((code) => {
				if (!isProfileRoleCode(code)) {
					return (
						<div key={code} className="border-border rounded-md border p-4">
							<p className="text-muted-foreground text-sm">
								El rol {code} no requiere campos de perfil satélite.
							</p>
						</div>
					);
				}
				return (
					<div key={code} className="border-border space-y-3 rounded-md border p-4">
						<h3 className="text-sm font-semibold">Perfil {code}</h3>
						{code === "DIR-E" && (
							<div>
								<label className="mb-2 block text-sm font-medium">Nivel</label>
								<Input
									value={String(
										(profiles[code] as { level?: string | null } | undefined)?.level ?? ""
									)}
									onChange={(e) => updateProfileField(code, { level: e.target.value })}
									placeholder="Nacional"
								/>
							</div>
						)}
						{code === "ANA-S" && (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div>
									<label htmlFor="profile-analyst-type" className="mb-2 block text-sm font-medium">
										Tipo de analista
									</label>
									<Select
										id="profile-analyst-type"
										value={String(
											(profiles[code] as { analyst_type?: string | null } | undefined)
												?.analyst_type ?? "tecnico"
										)}
										onChange={(e) => updateProfileField(code, { analyst_type: e.target.value })}
									>
										<option value="senior">Senior</option>
										<option value="tecnico">Técnico</option>
									</Select>
								</div>
								<div>
									<label className="mb-2 block text-sm font-medium">Especialidad</label>
									<Input
										value={String(
											(profiles[code] as { specialty?: string | null } | undefined)?.specialty ?? ""
										)}
										onChange={(e) => updateProfileField(code, { specialty: e.target.value })}
										placeholder="Vigilancia Tecnológica"
									/>
								</div>
							</div>
						)}
						{code === "INV-E" && (
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div>
									<label className="mb-2 block text-sm font-medium">Institución</label>
									<Input
										value={String(
											(profiles[code] as { institution?: string | null } | undefined)
												?.institution ?? ""
										)}
										onChange={(e) => updateProfileField(code, { institution: e.target.value })}
										placeholder="Universidad Central"
									/>
								</div>
								<div>
									<label className="mb-2 block text-sm font-medium">Grado académico</label>
									<Input
										value={String(
											(profiles[code] as { academic_degree?: string | null } | undefined)
												?.academic_degree ?? ""
										)}
										onChange={(e) => updateProfileField(code, { academic_degree: e.target.value })}
										placeholder="Doctor en Ciencias"
									/>
								</div>
							</div>
						)}
						{code === "GES-I" && (
							<div className="space-y-3">
								<div>
									<label className="mb-2 block text-sm font-medium">
										Taxonomías gestionadas (JSON)
									</label>
									<Input
										value={String(
											typeof (profiles[code] as { managed_taxonomies?: unknown })
												?.managed_taxonomies === "string"
												? (profiles[code] as { managed_taxonomies?: unknown }).managed_taxonomies
												: JSON.stringify(
														(profiles[code] as { managed_taxonomies?: unknown })
															?.managed_taxonomies ?? []
													)
										)}
										onChange={(e) =>
											updateProfileField(code, {
												managed_taxonomies: e.target.value,
											})
										}
										placeholder='["UNESCO","OECD"]'
									/>
								</div>
								<div>
									<label className="mb-2 block text-sm font-medium">Fuentes asignadas (JSON)</label>
									<Input
										value={String(
											typeof (profiles[code] as { assigned_sources?: unknown })
												?.assigned_sources === "string"
												? (profiles[code] as { assigned_sources?: unknown }).assigned_sources
												: JSON.stringify(
														(profiles[code] as { assigned_sources?: unknown })?.assigned_sources ??
															[]
													)
										)}
										onChange={(e) =>
											updateProfileField(code, {
												assigned_sources: e.target.value,
											})
										}
										placeholder='["Scopus","SciELO"]'
									/>
								</div>
								<div>
									<label className="mb-2 block text-sm font-medium">Nivel de normalización</label>
									<Input
										value={String(
											(profiles[code] as { normalization_level?: string | null } | undefined)
												?.normalization_level ?? ""
										)}
										onChange={(e) =>
											updateProfileField(code, {
												normalization_level: e.target.value,
											})
										}
										placeholder="Avanzado"
									/>
								</div>
							</div>
						)}
						{code === "COM-C" && (
							<div className="space-y-3">
								<div>
									<label className="mb-2 block text-sm font-medium">Líneas editoriales</label>
									<Textarea
										value={String(
											(profiles[code] as { editorial_lines?: string | null } | undefined)
												?.editorial_lines ?? ""
										)}
										onChange={(e) =>
											updateProfileField(code, {
												editorial_lines: e.target.value,
											})
										}
										rows={2}
									/>
								</div>
								<div>
									<label className="mb-2 block text-sm font-medium">Nivel de validación</label>
									<Input
										value={String(
											(profiles[code] as { validation_level?: string | null } | undefined)
												?.validation_level ?? ""
										)}
										onChange={(e) =>
											updateProfileField(code, {
												validation_level: e.target.value,
											})
										}
										placeholder="Editorial"
									/>
								</div>
							</div>
						)}
						{code === "ESP-T" && (
							<p className="text-muted-foreground text-sm">
								El rol ESP-T no requiere campos adicionales.
							</p>
						)}
					</div>
				);
			})}

			<div>
				<label htmlFor="assignment_reason" className="mb-2 block text-sm font-medium">
					Razón de la asignación (mínimo 10 caracteres)
				</label>
				<Textarea
					id="assignment_reason"
					value={assignmentReason}
					onChange={(e) => setAssignmentReason(e.target.value)}
					rows={2}
					placeholder="Justificación administrativa de la asignación…"
				/>
			</div>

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
