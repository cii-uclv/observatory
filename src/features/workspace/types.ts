export type WorkspaceRole =
	| "ADM-S"
	| "DIR-E"
	| "ANA-S"
	| "GES-I"
	| "ESP-T"
	| "COM-C"
	| "INV-E"
	| "USR-P";

export type WorkspaceRoleGroup = "human" | "public";

export interface WorkspaceRoleDefinition {
	code: WorkspaceRole;
	label: string;
	group: WorkspaceRoleGroup;
	description: string;
}

export type WorkspaceNavIcon = "home" | "settings";

export interface WorkspaceNavItem {
	id: string;
	label: string;
	href: string;
	icon: WorkspaceNavIcon;
	roles: WorkspaceRole[];
}

export interface WorkspaceNavGroup {
	id: string;
	label: string;
	items: WorkspaceNavItem[];
}
