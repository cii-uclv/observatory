import type { WorkspaceRole, WorkspaceRoleDefinition } from "../types";

export const WORKSPACE_ROLES: WorkspaceRoleDefinition[] = [
	{
		code: "ADM-S",
		label: "Administrador del Sistema",
		group: "human",
		description: "Administra la plataforma, las cuentas y la configuración general.",
	},
	{
		code: "DIR-E",
		label: "Director Estratégico",
		group: "human",
		description: "Define prioridades estratégicas y arbitra conflictos de pertinencia.",
	},
	{
		code: "ANA-S",
		label: "Analista Senior",
		group: "human",
		description: "Convierte datos validados en análisis, tableros y borradores.",
	},
	{
		code: "GES-I",
		label: "Gestor de Información",
		group: "human",
		description: "Valida fuentes, normaliza metadatos y mantiene vocabularios.",
	},
	{
		code: "ESP-T",
		label: "Especialista Temático",
		group: "human",
		description: "Detecta tendencias y coordina grupos de expertos y webinars.",
	},
	{
		code: "COM-C",
		label: "Comunicador Científico",
		group: "human",
		description: "Revisa el rigor científico y publica informes y boletines.",
	},
	{
		code: "INV-E",
		label: "Investigador Externo",
		group: "human",
		description: "Propone fuentes y solicita informes específicos.",
	},
	{
		code: "USR-P",
		label: "Usuario Público",
		group: "public",
		description: "Consulta la información abierta del Observatorio.",
	},
];

export const WORKSPACE_ROLE_CODES: WorkspaceRole[] = WORKSPACE_ROLES.map((role) => role.code);

export const DEFAULT_PUBLIC_ROLE: WorkspaceRole = "USR-P";

export const HUMAN_ROLES: WorkspaceRole[] = WORKSPACE_ROLES.filter(
	(role) => role.group === "human"
).map((role) => role.code);

const ROLE_LABELS = Object.fromEntries(
	WORKSPACE_ROLES.map((role) => [role.code, role.label])
) as Record<WorkspaceRole, string>;

const ROLE_DEFINITIONS = Object.fromEntries(
	WORKSPACE_ROLES.map((role) => [role.code, role])
) as Record<WorkspaceRole, WorkspaceRoleDefinition>;

export function getWorkspaceRoleLabel(code: WorkspaceRole): string {
	return ROLE_LABELS[code] ?? code;
}

export function getWorkspaceRoleDefinition(code: WorkspaceRole): WorkspaceRoleDefinition {
	return ROLE_DEFINITIONS[code];
}

export function normalizeWorkspaceRole(code: string | null | undefined): WorkspaceRole | null {
	if (!code) {
		return null;
	}

	const aliases: Record<string, WorkspaceRole | null> = {
		"DIR-01": "DIR-E",
		"COM-01": "COM-C",
		ADMIN: "ADM-S",
		"ANA-T": null,
		"SIS-O": null,
	};

	if (code in aliases) {
		return aliases[code];
	}

	if (code in ROLE_LABELS) {
		return code as WorkspaceRole;
	}

	return null;
}

export function normalizeWorkspaceRoles(codes: readonly string[]): WorkspaceRole[] {
	const result: WorkspaceRole[] = [];
	for (const code of codes) {
		const role = normalizeWorkspaceRole(code);
		if (role && !result.includes(role)) {
			result.push(role);
		}
	}
	return result;
}

export function isInternalRole(role: WorkspaceRole): boolean {
	return role !== "USR-P";
}
