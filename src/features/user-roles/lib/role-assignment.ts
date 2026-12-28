/**
 * User Role Assignment Helpers
 *
 * Pure validation and payload building for user-role assignments.
 */

import type {
	ProfileInputPayload,
	ProfileRoleCode,
	RoleCode,
	RoleProfilesInput,
	UserRoleAssignmentCreate,
} from "../types";

export const DEFAULT_CREATE_ASSIGNMENT_REASON = "Asignación inicial al crear usuario";

export const PROFILE_ROLE_CODES: { code: ProfileRoleCode; label: string }[] = [
	{ code: "DIR-E", label: "Directivo (DIR-E)" },
	{ code: "ANA-S", label: "Analista (ANA-S)" },
	{ code: "INV-E", label: "Investigador Externo (INV-E)" },
	{ code: "GES-I", label: "Gestor de Información (GES-I)" },
	{ code: "ESP-T", label: "Especialista Temático (ESP-T)" },
	{ code: "COM-C", label: "Comunicador de Ciencia (COM-C)" },
];

export interface RoleAssignmentValues {
	selectedRoles: RoleCode[];
	profiles: Partial<Record<RoleCode, ProfileInputPayload>>;
	expiresAt: string;
	assignmentReason: string;
}

export function isProfileRoleCode(code: RoleCode): code is ProfileRoleCode {
	return PROFILE_ROLE_CODES.some((item) => item.code === code);
}

export function createEmptyProfile(code: RoleCode): ProfileInputPayload {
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

function parseGesIProfile(profile: ProfileInputPayload): ProfileInputPayload {
	const source = profile as {
		managed_taxonomies?: unknown;
		assigned_sources?: unknown;
		normalization_level?: string | null;
	};
	return {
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
}

function buildRoleProfiles(values: RoleAssignmentValues): {
	roleProfiles: RoleProfilesInput | null;
	error: string | null;
} {
	const roleProfiles: RoleProfilesInput = {};

	for (const code of values.selectedRoles) {
		let profile = values.profiles[code] ?? createEmptyProfile(code);
		if (code === "GES-I") {
			try {
				profile = parseGesIProfile(profile);
			} catch {
				return {
					roleProfiles: null,
					error: "Las taxonomías y fuentes de GES-I deben ser JSON válido.",
				};
			}
		}
		roleProfiles[code] = profile;
	}

	return { roleProfiles, error: null };
}

export function validateRoleAssignment(
	values: RoleAssignmentValues,
	options: { requireRoles?: boolean } = {}
): string | null {
	const requireRoles = options.requireRoles ?? true;

	if (values.selectedRoles.length === 0) {
		return requireRoles ? "Seleccione al menos un rol." : null;
	}
	if (values.assignmentReason.trim().length < 10) {
		return "La razón de asignación debe tener al menos 10 caracteres.";
	}
	if (values.expiresAt) {
		const expires = new Date(values.expiresAt);
		if (Number.isNaN(expires.getTime())) {
			return "La fecha de expiración no es válida.";
		}
		if (expires.getTime() <= Date.now()) {
			return "La fecha de expiración debe ser futura.";
		}
	}

	const { error } = buildRoleProfiles(values);
	return error;
}

export function buildRoleAssignmentPayload(
	values: RoleAssignmentValues,
	userId: number,
	options: { requireRoles?: boolean } = {}
): { payload: UserRoleAssignmentCreate | null; error: string | null } {
	if (!Number.isInteger(userId) || userId < 1) {
		return { payload: null, error: "Debe seleccionar un usuario válido." };
	}

	const validationError = validateRoleAssignment(values, options);
	if (validationError) {
		return { payload: null, error: validationError };
	}

	if (values.selectedRoles.length === 0) {
		return { payload: null, error: null };
	}

	const { roleProfiles, error } = buildRoleProfiles(values);
	if (error || !roleProfiles) {
		return { payload: null, error: error ?? "No se pudo preparar la asignación de rol." };
	}

	const payload: UserRoleAssignmentCreate = {
		user_id: userId,
		role_profiles: roleProfiles,
		expires_at: values.expiresAt ? new Date(values.expiresAt).toISOString() : null,
		assignment_reason: values.assignmentReason.trim(),
	};

	return { payload, error: null };
}
