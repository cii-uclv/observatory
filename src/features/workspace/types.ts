/**
 * Workspace (shell) types.
 *
 * The effective role drives navigation, the adaptive dashboard and the
 * simulated guard. It never grants real permissions: the backend stays the
 * source of authority.
 */

export type WorkspaceRole =
	| "ADM-S"
	| "DIR-E"
	| "ANA-S"
	| "GES-I"
	| "ESP-T"
	| "COM-C"
	| "INV-E"
	| "USR-P"
	| "SIS-O";

export type WorkspaceRoleGroup = "human" | "public" | "system";

export interface WorkspaceRoleDefinition {
	code: WorkspaceRole;
	label: string;
	group: WorkspaceRoleGroup;
	description: string;
}

export type WorkspaceNavIcon =
	| "home"
	| "bell"
	| "file-text"
	| "clipboard-check"
	| "scale"
	| "user-plus"
	| "repeat"
	| "database"
	| "download"
	| "tags"
	| "shield-check"
	| "bar-chart"
	| "layout-dashboard"
	| "bell-ring"
	| "newspaper"
	| "mail"
	| "compass"
	| "users"
	| "video"
	| "trending-up"
	| "trophy"
	| "scroll-text"
	| "settings"
	| "user-round";

export interface WorkspaceNavItem {
	id: string;
	label: string;
	href: string;
	icon: WorkspaceNavIcon;
	roles: WorkspaceRole[];
	requiredPermission?: string;
}

export interface WorkspaceNavGroup {
	id: string;
	label: string;
	items: WorkspaceNavItem[];
}

export interface WorkspacePendingItem {
	id: string;
	title: string;
	status: string;
	href: string;
}

export interface WorkspaceActivityItem {
	id: string;
	text: string;
	actor: string;
	date: string;
}

export interface WorkspaceSummary {
	solicitudes: {
		total: number;
		activas: number;
		publicadas: number;
		registradas: number;
		enValidacion: number;
		enAnalisis: number;
		enRevision: number;
		enConciliacion: number;
		recurrentes: number;
	};
	fuentes: {
		total: number;
		activas: number;
		preliminares: number;
	};
	notificaciones: {
		total: number;
		noLeidas: number;
	};
	auditoria: {
		total: number;
	};
	historial: {
		total: number;
	};
	usuarios: {
		total: number;
		activos: number;
	};
}
