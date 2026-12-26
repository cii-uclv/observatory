"use client";

import { useState } from "react";

import { Button, Input, Select, Textarea } from "@/components/ui";

import { useUserRoleProfiles } from "../hooks";
import type { ProfileInputPayload, ProfileRoleCode, UserRoleProfile } from "../types";

const PROFILE_CODES: { value: ProfileRoleCode; label: string }[] = [
	{ value: "DIR-E", label: "Directivo (DIR-E)" },
	{ value: "ANA-S", label: "Analista (ANA-S)" },
	{ value: "INV-E", label: "Investigador Externo (INV-E)" },
	{ value: "GES-I", label: "Gestor de Información (GES-I)" },
	{ value: "ESP-T", label: "Especialista Temático (ESP-T)" },
	{ value: "COM-C", label: "Comunicador de Ciencia (COM-C)" },
];

function profileAsRecord(profile: UserRoleProfile | undefined): Record<string, unknown> {
	if (!profile) return {};
	return profile.profile as unknown as Record<string, unknown>;
}

interface RoleProfileEditorProps {
	userId: number;
	initialRoleCode?: ProfileRoleCode;
}

interface RoleProfileFormProps {
	userId: number;
	initialRoleCode?: ProfileRoleCode;
	profiles: UserRoleProfile[];
	createProfile: (vars: {
		roleCode: ProfileRoleCode;
		input: ProfileInputPayload;
	}) => Promise<unknown>;
	createProfilePending: boolean;
	updateProfile: (vars: {
		roleCode: ProfileRoleCode;
		input: ProfileInputPayload;
	}) => Promise<unknown>;
	updateProfilePending: boolean;
	deleteProfile: (roleCode: ProfileRoleCode) => Promise<unknown>;
	deleteProfilePending: boolean;
}

export function RoleProfileEditor({ userId, initialRoleCode }: RoleProfileEditorProps) {
	const {
		profiles,
		isLoading,
		isError,
		createProfile,
		createProfilePending,
		updateProfile,
		updateProfilePending,
		deleteProfile,
		deleteProfilePending,
	} = useUserRoleProfiles(userId);

	if (isLoading) {
		return <p className="text-muted-foreground text-sm">Cargando perfiles…</p>;
	}
	if (isError) {
		return (
			<p className="text-destructive text-sm" role="alert">
				No se pudieron cargar los perfiles del usuario.
			</p>
		);
	}

	return (
		<RoleProfileForm
			key={userId}
			userId={userId}
			initialRoleCode={initialRoleCode}
			profiles={profiles}
			createProfile={createProfile}
			createProfilePending={createProfilePending}
			updateProfile={updateProfile}
			updateProfilePending={updateProfilePending}
			deleteProfile={deleteProfile}
			deleteProfilePending={deleteProfilePending}
		/>
	);
}

function RoleProfileForm({
	userId,
	initialRoleCode,
	profiles,
	createProfile,
	createProfilePending,
	updateProfile,
	updateProfilePending,
	deleteProfile,
	deleteProfilePending,
}: RoleProfileFormProps) {
	const initialProfile = initialRoleCode
		? profiles.find((p) => p.role_code === initialRoleCode)
		: undefined;
	const initialRecord = profileAsRecord(initialProfile);

	const [roleCode, setRoleCode] = useState<ProfileRoleCode | "">(initialRoleCode ?? "");
	const [fields, setFields] = useState<Record<string, string>>({
		level: String(initialRecord.level ?? ""),
		analyst_type: String(initialRecord.analyst_type ?? "tecnico"),
		specialty: String(initialRecord.specialty ?? ""),
		institution: String(initialRecord.institution ?? ""),
		academic_degree: String(initialRecord.academic_degree ?? ""),
		normalization_level: String(initialRecord.normalization_level ?? ""),
		editorial_lines: String(initialRecord.editorial_lines ?? ""),
		validation_level: String(initialRecord.validation_level ?? ""),
	});
	const [taxonomies, setTaxonomies] = useState(
		initialProfile?.profile && "managed_taxonomies" in initialProfile.profile
			? JSON.stringify(initialProfile.profile.managed_taxonomies ?? [], null, 2)
			: "[]"
	);
	const [sources, setSources] = useState(
		initialProfile?.profile && "assigned_sources" in initialProfile.profile
			? JSON.stringify(initialProfile.profile.assigned_sources ?? [], null, 2)
			: "[]"
	);
	const [error, setError] = useState<string | null>(null);
	const [feedback, setFeedback] = useState<string | null>(null);
	const [dirty, setDirty] = useState(false);

	const existing = roleCode ? profiles.find((p) => p.role_code === roleCode) : undefined;

	function selectCode(next: string) {
		const code = next as ProfileRoleCode | "";
		if (code === roleCode) return;
		if (dirty && !window.confirm("Hay cambios sin guardar en este perfil. ¿Descartarlos?")) {
			return;
		}
		setDirty(false);
		setRoleCode(code);
		setError(null);
		setFeedback(null);
		if (!code) {
			setFields({});
			return;
		}
		const current = profiles.find((p) => p.role_code === code);
		const record = profileAsRecord(current);
		setFields({
			level: String(record.level ?? ""),
			analyst_type: String(record.analyst_type ?? "tecnico"),
			specialty: String(record.specialty ?? ""),
			institution: String(record.institution ?? ""),
			academic_degree: String(record.academic_degree ?? ""),
			normalization_level: String(record.normalization_level ?? ""),
			editorial_lines: String(record.editorial_lines ?? ""),
			validation_level: String(record.validation_level ?? ""),
		});
		setTaxonomies(
			current?.profile && "managed_taxonomies" in current.profile
				? JSON.stringify(current.profile.managed_taxonomies ?? [], null, 2)
				: "[]"
		);
		setSources(
			current?.profile && "assigned_sources" in current.profile
				? JSON.stringify(current.profile.assigned_sources ?? [], null, 2)
				: "[]"
		);
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError(null);
		setFeedback(null);
		if (!roleCode) {
			setError("Seleccione un código de rol.");
			return;
		}

		let input: ProfileInputPayload;
		switch (roleCode) {
			case "DIR-E":
				input = { level: fields.level || null };
				break;
			case "ANA-S":
				input = {
					analyst_type: (fields.analyst_type || "tecnico") as "senior" | "tecnico",
					specialty: fields.specialty || null,
				};
				break;
			case "INV-E":
				input = {
					institution: fields.institution || null,
					academic_degree: fields.academic_degree || null,
				};
				break;
			case "GES-I": {
				try {
					input = {
						managed_taxonomies: JSON.parse(taxonomies || "[]"),
						assigned_sources: JSON.parse(sources || "[]"),
						normalization_level: fields.normalization_level || null,
					};
				} catch {
					setError("Taxonomías y fuentes deben ser JSON válido.");
					return;
				}
				break;
			}
			case "ESP-T":
				input = {};
				break;
			case "COM-C":
				input = {
					editorial_lines: fields.editorial_lines || null,
					validation_level: fields.validation_level || null,
				};
				break;
		}

		try {
			if (existing) {
				await updateProfile({ roleCode, input });
				setFeedback("Perfil actualizado.");
			} else {
				await createProfile({ roleCode, input });
				setFeedback("Perfil creado.");
			}
			setDirty(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo guardar el perfil.");
		}
	}

	async function handleDelete() {
		if (!roleCode || !existing) return;
		setError(null);
		try {
			await deleteProfile(roleCode);
			setFeedback("Perfil eliminado.");
			setFields({});
			setDirty(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo eliminar el perfil.");
		}
	}

	const record = profileAsRecord(existing);

	return (
		<div className="space-y-4">
			<div className="max-w-sm">
				<label htmlFor="profile_role_code" className="mb-2 block text-sm font-medium">
					Perfil satélite del usuario #{userId}
				</label>
				<Select
					id="profile_role_code"
					value={roleCode}
					onChange={(e) => selectCode(e.target.value)}
				>
					<option value="">Seleccionar rol</option>
					{PROFILE_CODES.map((opt) => (
						<option key={opt.value} value={opt.value}>
							{opt.label}
							{profiles.some((p) => p.role_code === opt.value) ? " · perfil creado" : ""}
						</option>
					))}
				</Select>
			</div>

			{roleCode && (
				<form
					onSubmit={handleSubmit}
					onChange={() => setDirty(true)}
					className="border-border space-y-4 rounded-md border p-4"
				>
					<div className="flex items-center justify-between">
						<h3 className="text-sm font-semibold">{roleCode}</h3>
						<span className="text-muted-foreground text-xs">
							{existing ? "Perfil existente" : "Nuevo perfil"}
						</span>
					</div>

					{roleCode === "DIR-E" && (
						<div>
							<label htmlFor="profile-level" className="mb-2 block text-sm font-medium">
								Nivel
							</label>
							<Input
								id="profile-level"
								value={fields.level ?? ""}
								onChange={(e) => setFields((p) => ({ ...p, level: e.target.value }))}
								placeholder="Nacional"
							/>
						</div>
					)}

					{roleCode === "ANA-S" && (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<label htmlFor="profile-analyst-type" className="mb-2 block text-sm font-medium">
									Tipo
								</label>
								<Select
									id="profile-analyst-type"
									value={fields.analyst_type ?? "tecnico"}
									onChange={(e) => setFields((p) => ({ ...p, analyst_type: e.target.value }))}
								>
									<option value="senior">Senior</option>
									<option value="tecnico">Técnico</option>
								</Select>
							</div>
							<div>
								<label htmlFor="profile-specialty" className="mb-2 block text-sm font-medium">
									Especialidad
								</label>
								<Input
									id="profile-specialty"
									value={fields.specialty ?? ""}
									onChange={(e) => setFields((p) => ({ ...p, specialty: e.target.value }))}
								/>
							</div>
						</div>
					)}

					{roleCode === "INV-E" && (
						<>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div>
									<label htmlFor="profile-institution" className="mb-2 block text-sm font-medium">
										Institución
									</label>
									<Input
										id="profile-institution"
										value={fields.institution ?? ""}
										onChange={(e) => setFields((p) => ({ ...p, institution: e.target.value }))}
									/>
								</div>
								<div>
									<label
										htmlFor="profile-academic-degree"
										className="mb-2 block text-sm font-medium"
									>
										Grado académico
									</label>
									<Input
										id="profile-academic-degree"
										value={fields.academic_degree ?? ""}
										onChange={(e) =>
											setFields((p) => ({
												...p,
												academic_degree: e.target.value,
											}))
										}
									/>
								</div>
							</div>
							{existing && "reputation_credits" in existing.profile && (
								<dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
									<div>
										<dt className="text-muted-foreground">Reputación</dt>
										<dd>{existing.profile.reputation_credits}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Discrepancias ganadas</dt>
										<dd>{existing.profile.discrepancies_won}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Discrepancias perdidas</dt>
										<dd>{existing.profile.discrepancies_lost}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Fuentes propuestas</dt>
										<dd>{existing.profile.proposed_sources}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Rechazadas por pertinencia</dt>
										<dd>{existing.profile.sources_rejected_relevance}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Rechazadas por técnica</dt>
										<dd>{existing.profile.sources_rejected_technical}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Informes descargados</dt>
										<dd>{existing.profile.downloaded_reports}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Solicitudes abandonadas</dt>
										<dd>{existing.profile.abandoned_requests}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Solicitudes creadas</dt>
										<dd>{existing.profile.created_requests}</dd>
									</div>
									<div>
										<dt className="text-muted-foreground">Última actividad</dt>
										<dd>
											{existing.profile.last_activity
												? new Date(existing.profile.last_activity).toLocaleString("es-ES")
												: "—"}
										</dd>
									</div>
								</dl>
							)}
						</>
					)}

					{roleCode === "GES-I" && (
						<div className="space-y-3">
							<div>
								<label htmlFor="profile-taxonomies" className="mb-2 block text-sm font-medium">
									Taxonomías gestionadas (JSON)
								</label>
								<Textarea
									id="profile-taxonomies"
									value={taxonomies}
									onChange={(e) => setTaxonomies(e.target.value)}
									rows={3}
								/>
							</div>
							<div>
								<label htmlFor="profile-sources" className="mb-2 block text-sm font-medium">
									Fuentes asignadas (JSON)
								</label>
								<Textarea
									id="profile-sources"
									value={sources}
									onChange={(e) => setSources(e.target.value)}
									rows={3}
								/>
							</div>
							<div>
								<label
									htmlFor="profile-normalization-level"
									className="mb-2 block text-sm font-medium"
								>
									Nivel de normalización
								</label>
								<Input
									id="profile-normalization-level"
									value={fields.normalization_level ?? ""}
									onChange={(e) =>
										setFields((p) => ({
											...p,
											normalization_level: e.target.value,
										}))
									}
								/>
							</div>
						</div>
					)}

					{roleCode === "COM-C" && (
						<div className="space-y-3">
							<div>
								<label htmlFor="profile-editorial-lines" className="mb-2 block text-sm font-medium">
									Líneas editoriales
								</label>
								<Textarea
									id="profile-editorial-lines"
									value={fields.editorial_lines ?? ""}
									onChange={(e) =>
										setFields((p) => ({
											...p,
											editorial_lines: e.target.value,
										}))
									}
									rows={2}
								/>
							</div>
							<div>
								<label
									htmlFor="profile-validation-level"
									className="mb-2 block text-sm font-medium"
								>
									Nivel de validación
								</label>
								<Input
									id="profile-validation-level"
									value={fields.validation_level ?? ""}
									onChange={(e) =>
										setFields((p) => ({
											...p,
											validation_level: e.target.value,
										}))
									}
								/>
							</div>
						</div>
					)}

					{roleCode === "ESP-T" && (
						<p className="text-muted-foreground text-sm">
							El rol ESP-T no requiere campos adicionales.
							{record.expert_info_id ? ` ID de perfil: ${String(record.expert_info_id)}` : ""}
						</p>
					)}

					{error && (
						<p className="text-destructive text-sm" role="alert">
							{error}
						</p>
					)}
					{feedback && <p className="text-muted-foreground text-sm">{feedback}</p>}

					<div className="flex gap-2">
						<Button type="submit" size="sm" disabled={createProfilePending || updateProfilePending}>
							{createProfilePending || updateProfilePending
								? "Guardando…"
								: existing
									? "Actualizar perfil"
									: "Crear perfil"}
						</Button>
						{existing && (
							<Button
								type="button"
								size="sm"
								variant="destructive"
								onClick={() => void handleDelete()}
								disabled={deleteProfilePending}
							>
								Eliminar
							</Button>
						)}
					</div>
				</form>
			)}
		</div>
	);
}
