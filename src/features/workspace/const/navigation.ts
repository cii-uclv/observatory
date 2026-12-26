import type { WorkspaceNavGroup, WorkspaceNavItem, WorkspaceRole } from "../types";

import { WORKSPACE_ROLE_CODES } from "./roles";

const ALL_ROLES: WorkspaceRole[] = WORKSPACE_ROLE_CODES;

function item(
	id: string,
	label: string,
	href: string,
	icon: WorkspaceNavItem["icon"],
	roles: WorkspaceRole[]
): WorkspaceNavItem {
	return { id, label, href, icon, roles };
}

export const WORKSPACE_NAV_GROUPS: WorkspaceNavGroup[] = [
	{
		id: "trabajo",
		label: "Trabajo",
		items: [item("inicio", "Inicio", "/panel", "home", ALL_ROLES)],
	},
	{
		id: "gobierno",
		label: "Gobierno",
		items: [
			item("administracion", "Administración", "/panel/administracion", "settings", ["ADM-S"]),
		],
	},
];

export function getNavigationForRole(role: WorkspaceRole): WorkspaceNavGroup[] {
	return WORKSPACE_NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((entry) => entry.roles.includes(role)),
	})).filter((group) => group.items.length > 0);
}

export function getAllNavigationItems(): WorkspaceNavItem[] {
	return WORKSPACE_NAV_GROUPS.flatMap((group) => group.items);
}

const BREADCRUMB_LABELS: Record<string, string> = {
	"/panel": "Inicio",
	"/panel/administracion": "Administración",
	"/panel/administracion/roles": "Roles",
	"/panel/administracion/permisos": "Permisos",
	"/panel/administracion/asignaciones": "Asignaciones",
	"/panel/administracion/usuarios": "Usuarios",
};

export function getBreadcrumbLabel(pathname: string): string {
	const path = pathname.split("?")[0] ?? pathname;
	if (BREADCRUMB_LABELS[path]) {
		return BREADCRUMB_LABELS[path];
	}
	const match = Object.keys(BREADCRUMB_LABELS)
		.sort((a, b) => b.length - a.length)
		.find((prefix) => path.startsWith(`${prefix}/`));
	return match ? BREADCRUMB_LABELS[match] : "Panel";
}
