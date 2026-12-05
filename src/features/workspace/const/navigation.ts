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
	roles: WorkspaceRole[],
	requiredPermission?: string
): WorkspaceNavItem {
	return requiredPermission
		? { id, label, href, icon, roles, requiredPermission }
		: { id, label, href, icon, roles };
}

/**
 * Main workspace navigation, grouped for visual clarity.
 *
 * Mirrors `docs/interface/02-navegacion.md` §2.1-2.2. When `grantedPermissions`
 * is provided, domain sections respond dynamically to changes in `rol_permisos`
 * while `SIS-O` keeps read-only visibility across all sections.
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
				grant("INV-E", "ADM-S"),
				"solicitudes:crear"
			),
			item(
				"validacion",
				"Validación",
				"/panel/validacion",
				"clipboard-check",
				grant("GES-I", "ADM-S"),
				"solicitudes:validar"
			),
			item(
				"conciliaciones",
				"Conciliaciones",
				"/panel/conciliaciones",
				"scale",
				grant("DIR-E", "ADM-S"),
				"conciliaciones:resolver"
			),
			item(
				"solicitudes-rol",
				"Solicitudes de rol",
				"/panel/solicitudes-rol",
				"user-plus",
				grant("DIR-E", "ADM-S"),
				"solicitudes_rol:resolver"
			),
			item(
				"recurrencias",
				"Recurrencias",
				"/panel/recurrencias",
				"repeat",
				grant("INV-E", "GES-I", "ANA-S", "ADM-S"),
				"recurrencias:consultar"
			),
		],
	},
	{
		id: "datos",
		label: "Datos",
		items: [
			item(
				"fuentes",
				"Fuentes",
				"/panel/fuentes",
				"database",
				grant("GES-I", "ADM-S"),
				"fuentes:gestionar"
			),
			item(
				"cosechas",
				"Cosechas",
				"/panel/cosechas",
				"download",
				grant("GES-I", "ADM-S"),
				"cosechas:consultar"
			),
			item(
				"metadatos",
				"Metadatos",
				"/panel/metadatos",
				"tags",
				grant("GES-I", "ANA-S", "DIR-E", "ESP-T", "ADM-S"),
				"metadatos:consultar"
			),
			item(
				"calidad",
				"Calidad del dato",
				"/panel/metadatos/calidad",
				"shield-check",
				grant("GES-I", "ANA-S", "ADM-S"),
				"calidad:consultar"
			),
		],
	},
	{
		id: "contenido",
		label: "Análisis y contenido",
		items: [
			item(
				"analisis",
				"Análisis",
				"/panel/analisis",
				"bar-chart",
				grant("ANA-S", "ADM-S"),
				"analisis:crear"
			),
			item(
				"dashboards",
				"Dashboards",
				"/panel/dashboards",
				"layout-dashboard",
				grant("ANA-S", "ESP-T", "ADM-S"),
				"dashboards:consultar"
			),
			item(
				"alertas",
				"Alertas",
				"/panel/alertas",
				"bell-ring",
				grant("GES-I", "ANA-S", "ADM-S"),
				"alertas:consultar"
			),
			item(
				"informes",
				"Informes",
				"/panel/informes",
				"newspaper",
				grant("INV-E", "ANA-S", "COM-C", "DIR-E", "ADM-S"),
				"informes:consultar"
			),
			item(
				"boletines",
				"Boletines",
				"/panel/boletines",
				"mail",
				grant("COM-C", "ADM-S"),
				"boletines:gestionar"
			),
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
				grant("DIR-E", "ESP-T", "ADM-S"),
				"prospectiva:consultar"
			),
			item(
				"grupos",
				"Grupos de expertos",
				"/panel/grupos-expertos",
				"users",
				grant("ESP-T", "ADM-S"),
				"grupos_expertos:gestionar"
			),
			item(
				"webinars",
				"Webinars",
				"/panel/webinars",
				"video",
				grant("ESP-T", "ADM-S"),
				"webinars:gestionar"
			),
			item(
				"tendencias",
				"Tendencias",
				"/panel/tendencias",
				"trending-up",
				grant("ESP-T", "ADM-S"),
				"tendencias:consultar"
			),
			item(
				"ranking",
				"Ranking",
				"/panel/tendencias?tipo=ranking",
				"trophy",
				grant("DIR-E", "ADM-S"),
				"ranking:consultar"
			),
		],
	},
	{
		id: "gobierno",
		label: "Gobierno",
		items: [
			item(
				"auditoria",
				"Auditoría",
				"/panel/auditoria",
				"scroll-text",
				grant("DIR-E", "ADM-S"),
				"auditoria:consultar"
			),
			item(
				"administracion",
				"Administración",
				"/panel/administracion",
				"settings",
				grant("ADM-S"),
				"administracion:acceder"
			),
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
 * When `grantedPermissions` is supplied, domain entries are evaluated against
 * the active role's fine-grained permissions (except `SIS-O`, which remains
 * read-only across all sections).
 */
export function getNavigationForRole(
	role: WorkspaceRole,
	grantedPermissions?: ReadonlySet<string>
): WorkspaceNavGroup[] {
	return WORKSPACE_NAV_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((entry) => {
			if (!grantedPermissions || role === "SIS-O" || !entry.requiredPermission) {
				return entry.roles.includes(role);
			}
			return grantedPermissions.has(entry.requiredPermission);
		}),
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
