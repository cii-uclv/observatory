"use client";

import { Checkbox, Input, Select, Textarea } from "@/components/ui";

import type { RoleAssignmentDraft } from "../hooks/useRoleAssignmentDraft";
import { useRoleOptions } from "../hooks/useUserRoleAssignments";
import { isProfileRoleCode } from "../lib/role-assignment";
import type { RoleCode } from "../types";

import { ExpirationDateTimeField } from "./ExpirationDateTimeField";

interface RoleAssignmentFieldsProps {
	draft: RoleAssignmentDraft;
	showExpiresAt?: boolean;
}

export function RoleAssignmentFields({ draft, showExpiresAt = true }: RoleAssignmentFieldsProps) {
	const rolesQuery = useRoleOptions({ assignableOnly: true });
	const roleOptions = rolesQuery.data ?? [];
	const { selectedRoles, profiles, toggleRole, updateProfileField } = draft;

	return (
		<div className="space-y-5">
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

			{selectedRoles.length === 0 ? (
				<p className="text-muted-foreground text-sm">
					Selecciona al menos un rol para configurar su perfil, vigencia y razón.
				</p>
			) : (
				<>
					{showExpiresAt ? (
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
					) : null}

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
											<label
												htmlFor="profile-analyst-type"
												className="mb-2 block text-sm font-medium"
											>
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
													(profiles[code] as { specialty?: string | null } | undefined)
														?.specialty ?? ""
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
												onChange={(e) =>
													updateProfileField(code, { academic_degree: e.target.value })
												}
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
														? (profiles[code] as { managed_taxonomies?: unknown })
																.managed_taxonomies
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
											<label className="mb-2 block text-sm font-medium">
												Fuentes asignadas (JSON)
											</label>
											<Input
												value={String(
													typeof (profiles[code] as { assigned_sources?: unknown })
														?.assigned_sources === "string"
														? (profiles[code] as { assigned_sources?: unknown }).assigned_sources
														: JSON.stringify(
																(profiles[code] as { assigned_sources?: unknown })
																	?.assigned_sources ?? []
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
											<label className="mb-2 block text-sm font-medium">
												Nivel de normalización
											</label>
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
							value={draft.assignmentReason}
							onChange={(e) => draft.setAssignmentReason(e.target.value)}
							rows={2}
							placeholder="Justificación administrativa de la asignación…"
						/>
					</div>
				</>
			)}
		</div>
	);
}
