"use client";

import { useState } from "react";

import { Button, Input, Select, Textarea } from "@/components/ui";

import { useUserRoleAssignments } from "../hooks";
import type {
	ProfileInputPayload,
	ProfileRoleCode,
	RoleProfilesInput,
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

interface UserRoleFormProps {
	onSuccess?: () => void;
	fixedUserId?: number;
}

function emptyProfile(code: ProfileRoleCode): ProfileInputPayload {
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
			return {};
	}
}

export function UserRoleForm({ onSuccess, fixedUserId }: UserRoleFormProps = {}) {
	const [userId, setUserId] = useState(fixedUserId ? String(fixedUserId) : "");
	const [selectedRoles, setSelectedRoles] = useState<ProfileRoleCode[]>([]);
	const [profiles, setProfiles] = useState<Partial<Record<ProfileRoleCode, ProfileInputPayload>>>(
		{}
	);
	const [expiresAt, setExpiresAt] = useState("");
	const [assignmentReason, setAssignmentReason] = useState("");
	const [submitError, setSubmitError] = useState<string | null>(null);

	const { createAssignment, createAssignmentPending } = useUserRoleAssignments();

	function toggleRole(code: ProfileRoleCode) {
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

	function updateProfileField(code: ProfileRoleCode, patch: Record<string, unknown>) {
		setProfiles((prev) => ({
			...prev,
			[code]: { ...(prev[code] ?? {}), ...patch } as ProfileInputPayload,
		}));
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setSubmitError(null);

		const parsedUserId = Number(userId);
		if (!Number.isInteger(parsedUserId) || parsedUserId < 1) {
			setSubmitError("Debe indicar un ID de usuario válido.");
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
		if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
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
			setUserId(fixedUserId ? String(fixedUserId) : "");
			setSelectedRoles([]);
			setProfiles({});
			setExpiresAt("");
			setAssignmentReason("");
			onSuccess?.();
		} catch (error) {
			setSubmitError(error instanceof Error ? error.message : "No se pudo crear la asignación.");
		}
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-5">
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<label htmlFor="user_id" className="mb-2 block text-sm font-medium">
						ID de usuario
					</label>
					<Input
						id="user_id"
						type="number"
						min={1}
						value={userId}
						onChange={(e) => setUserId(e.target.value)}
						placeholder="Ej. 42"
						disabled={Boolean(fixedUserId)}
					/>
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
				</div>
			</div>

			<fieldset>
				<legend className="mb-2 text-sm font-medium">Roles a asignar</legend>
				<div className="flex flex-wrap gap-4">
					{PROFILE_ROLE_CODES.map(({ code, label }) => (
						<label key={code} className="flex items-center gap-2 text-sm">
							<input
								type="checkbox"
								checked={selectedRoles.includes(code)}
								onChange={() => toggleRole(code)}
							/>
							{label}
						</label>
					))}
				</div>
			</fieldset>

			{selectedRoles.map((code) => (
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
								<label className="mb-2 block text-sm font-medium">Tipo de analista</label>
								<Select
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
										(profiles[code] as { institution?: string | null } | undefined)?.institution ??
											""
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
										typeof (profiles[code] as { assigned_sources?: unknown })?.assigned_sources ===
											"string"
											? (profiles[code] as { assigned_sources?: unknown }).assigned_sources
											: JSON.stringify(
													(profiles[code] as { assigned_sources?: unknown })?.assigned_sources ?? []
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
										(profiles[code] as { normalization_level?: string | null })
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
										(profiles[code] as { editorial_lines?: string | null })?.editorial_lines ?? ""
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
										(profiles[code] as { validation_level?: string | null })?.validation_level ?? ""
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
			))}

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
