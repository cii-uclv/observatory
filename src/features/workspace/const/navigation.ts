import type { WorkspaceNavGroup, WorkspaceNavItem, WorkspaceRole } from "../types";

import { WORKSPACE_ROLES } from "./roles";

const ALL_ROLES: WorkspaceRole[] = WORKSPACE_ROLES.map((role) => role.code);

/**
 * Adds the system simulation role to every section it may inspect read-only.
 */
function grant(...roles: WorkspaceRole[]): WorkspaceRole[] {
	return [...roles, "SIS-O"];
}

function item(
	id: string,
	label: string,
	href: string,
	icon: WorkspaceNavItem["icon"],
	roles: WorkspaceRole[]
): WorkspaceNavItem {
	return { id, label, href, icon, roles };
}

/**
 * Main workspace navigation, grouped for visual clarity.
 *
 * Mirrors `docs/interface/02-navegacion.md` §2.1-2.2. The item visibility is
 * filtered by the effective role at render time; groups with no visible items
 * disappear.
 */
export const WORKSPACE_NAV_GROUPS: WorkspaceNavGroup[] = [
	{
		id: "trabajo",
		label: "Trabajo",
		items: [
			item("inicio", "Inicio", "/panel", "home", ALL_ROLES),
			item("notificaciones", "Notificaciones", "/panel/notificaciones", "bell", ALL_ROLES),
		],
	},
	{
		id: "solicitudes",
		label: "Solicitudes",
		items: [
			item(
				"mis-solicitudes",
				"Mis solicitudes",
				"/panel/solicitudes",
				"file-text",
				grant("INV-E", "ADM-S")
			),
			item(
				"validacion",
				"Validación",
				"/panel/validacion",
				"clipboard-check",
				grant("GES-I", "ADM-S")
			),
			item(
				"conciliaciones",
				"Conciliaciones",
				"/panel/conciliaciones",
				"scale",
				grant("DIR-E", "ADM-S")
			),
			item(
				"solicitudes-rol",
				"Solicitudes de rol",
				"/panel/solicitudes-rol",
				"user-plus",
				grant("DIR-E", "ADM-S")
			),
			item(
				"recurrencias",
				"Recurrencias",
				"/panel/recurrencias",
				"repeat",
				grant("INV-E", "GES-I", "ANA-S", "ADM-S")
			),
		],
	},
	{
		id: "datos",
		label: "Datos",
		items: [
			item("fuentes", "Fuentes", "/panel/fuentes", "database", grant("GES-I", "ADM-S")),
			item("cosechas", "Cosechas", "/panel/cosechas", "download", grant("GES-I", "ADM-S")),
			item(
				"metadatos",
				"Metadatos",
				"/panel/metadatos",
				"tags",
				grant("GES-I", "ANA-S", "DIR-E", "ESP-T", "ADM-S")
			),
			item(
				"calidad",
				"Calidad del dato",
				"/panel/metadatos/calidad",
				"shield-check",
				grant("GES-I", "ANA-S", "ADM-S")
			),
		],
	},
	{
		id: "contenido",
		label: "Análisis y contenido",
		items: [
			item("analisis", "Análisis", "/panel/analisis", "bar-chart", grant("ANA-S", "ADM-S")),
			item(
				"dashboards",
				"Dashboards",
				"/panel/dashboards",
				"layout-dashboard",
				grant("ANA-S", "ESP-T", "ADM-S")
			),
			item("alertas", "Alertas", "/panel/alertas", "bell-ring", grant("GES-I", "ANA-S", "ADM-S")),
			item(
				"informes",
				"Informes",
				"/panel/informes",
				"newspaper",
				grant("INV-E", "ANA-S", "COM-C", "DIR-E", "ADM-S")
			),
			item("boletines", "Boletines", "/panel/boletines", "mail", grant("COM-C", "ADM-S")),
		],
	},
	{
		id: "estrategia",
		label: "Estrategia",
		items: [
			item(
				"prospectiva",
				"Prospectiva",
				"/panel/prospectiva",
				"compass",
				grant("DIR-E", "ESP-T", "ADM-S")
			),
			item(
				"grupos",
				"Grupos de expertos",
				"/panel/grupos-expertos",
				"users",
				grant("ESP-T", "ADM-S")
			),
			item("webinars", "Webinars", "/panel/webinars", "video", grant("ESP-T", "ADM-S")),
			item("tendencias", "Tendencias", "/panel/tendencias", "trending-up", grant("ESP-T", "ADM-S")),
			item(
				"ranking",
				"Ranking",
				"/panel/tendencias?tipo=ranking",
				"trophy",
				grant("DIR-E", "ADM-S")
			),
		],
	},
	{
		id: "gobierno",
		label: "Gobierno",
		items: [
			item("auditoria", "Auditoría", "/panel/auditoria", "scroll-text", grant("DIR-E", "ADM-S")),
			item("administracion", "Administración", "/panel/administracion", "settings", grant("ADM-S")),
		],
	},
	{
		id: "cuenta",
		label: "Cuenta",
		items: [item("mi-cuenta", "Mi cuenta", "/panel/mi-cuenta/perfil", "user-round", ALL_ROLES)],
	},
];

/**
 * Returns the navigation groups visible for the given effective role.
 */
export function getNavigationForRole(role: WorkspaceRole): WorkspaceNavGroup[] {
	return WORKSPACE_NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((entry) => entry.roles.includes(role)),
	})).filter((group) => group.items.length > 0);
}

export function getAllNavigationItems(): WorkspaceNavItem[] {
	return WORKSPACE_NAV_GROUPS.flatMap((group) => group.items);
}

/**
 * Resolves the most specific navigation label for a pathname, for breadcrumbs.
 */
export function getBreadcrumbLabel(pathname: string): string {
	const path = pathname.split("?")[0];
	let current: WorkspaceNavItem | null = null;

	for (const entry of getAllNavigationItems()) {
		const hrefPath = entry.href.split("?")[0];
		const matches = hrefPath === "/panel" ? path === "/panel" : path.startsWith(hrefPath);
		if (!matches) {
			continue;
		}

		if (!current || hrefPath.length > current.href.split("?")[0].length) {
			current = entry;
		}
	}

	return current?.label ?? "Panel";
}
