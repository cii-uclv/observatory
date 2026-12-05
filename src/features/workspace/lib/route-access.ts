import type { WorkspaceRole } from "../types";

interface RouteRule {
	prefix: string;
	roles: WorkspaceRole[];
	requiredPermissions?: string[];
	exact?: boolean;
}

const ALL: WorkspaceRole[] = [
	"ADM-S",
	"DIR-E",
	"ANA-S",
	"GES-I",
	"ESP-T",
	"COM-C",
	"INV-E",
	"USR-P",
	"SIS-O",
];

/**
 * Route access rules derived from `docs/interface/01-arquitectura-informacion.md`
 * §4 and the role navigation matrix. The longest matching prefix wins.
 *
 * This is a simulated guard for the UI only. The backend remains the source
 * of truth once a domain is connected.
 */
const ROUTE_RULES: RouteRule[] = [
	{ prefix: "/panel", roles: ALL, exact: true },
	{ prefix: "/panel/notificaciones", roles: ALL },
	{ prefix: "/panel/mi-cuenta", roles: ALL },
	{
		prefix: "/panel/solicitudes-rol",
		roles: ["DIR-E", "ADM-S", "SIS-O"],
		requiredPermissions: ["solicitudes_rol:resolver"],
	},
	{
		prefix: "/panel/solicitudes",
		roles: ["INV-E", "ADM-S", "SIS-O"],
		requiredPermissions: ["solicitudes:crear"],
	},
	{
		prefix: "/panel/validacion",
		roles: ["GES-I", "ADM-S", "SIS-O"],
		requiredPermissions: ["solicitudes:validar"],
	},
	{
		prefix: "/panel/conciliaciones",
		roles: ["DIR-E", "ADM-S", "SIS-O"],
		requiredPermissions: ["conciliaciones:resolver"],
	},
	{
		prefix: "/panel/fuentes",
		roles: ["GES-I", "ADM-S", "INV-E", "SIS-O"],
		requiredPermissions: ["fuentes:gestionar", "solicitudes:crear"],
	},
	{
		prefix: "/panel/cosechas",
		roles: ["GES-I", "ADM-S", "SIS-O"],
		requiredPermissions: ["cosechas:consultar"],
	},
	{
		prefix: "/panel/metadatos/calidad",
		roles: ["GES-I", "ANA-S", "ADM-S", "SIS-O"],
		requiredPermissions: ["calidad:consultar"],
	},
	{
		prefix: "/panel/metadatos",
		roles: ["GES-I", "ANA-S", "DIR-E", "ESP-T", "ADM-S", "SIS-O"],
		requiredPermissions: ["metadatos:consultar"],
	},
	{
		prefix: "/panel/analisis",
		roles: ["ANA-S", "ADM-S", "SIS-O"],
		requiredPermissions: ["analisis:crear"],
	},
	{
		prefix: "/panel/dashboards",
		roles: ["ANA-S", "ESP-T", "ADM-S", "SIS-O"],
		requiredPermissions: ["dashboards:consultar"],
	},
	{
		prefix: "/panel/alertas",
		roles: ["GES-I", "ANA-S", "ADM-S", "SIS-O"],
		requiredPermissions: ["alertas:consultar"],
	},
	{
		prefix: "/panel/informes",
		roles: ["INV-E", "ANA-S", "COM-C", "DIR-E", "ADM-S", "SIS-O"],
		requiredPermissions: ["informes:consultar", "informes:publicar"],
	},
	{
		prefix: "/panel/boletines",
		roles: ["COM-C", "ADM-S", "SIS-O"],
		requiredPermissions: ["boletines:gestionar"],
	},
	{
		prefix: "/panel/recurrencias",
		roles: ["INV-E", "GES-I", "ANA-S", "ADM-S", "SIS-O"],
		requiredPermissions: ["recurrencias:consultar"],
	},
	{
		prefix: "/panel/prospectiva",
		roles: ["DIR-E", "ESP-T", "ADM-S", "SIS-O"],
		requiredPermissions: ["prospectiva:consultar", "prospectiva:crear"],
	},
	{
		prefix: "/panel/grupos-expertos",
		roles: ["ESP-T", "ADM-S", "SIS-O"],
		requiredPermissions: ["grupos_expertos:gestionar"],
	},
	{
		prefix: "/panel/webinars",
		roles: ["ESP-T", "ADM-S", "SIS-O"],
		requiredPermissions: ["webinars:gestionar"],
	},
	{
		prefix: "/panel/tendencias",
		roles: ["ESP-T", "DIR-E", "ADM-S", "SIS-O"],
		requiredPermissions: ["tendencias:consultar", "ranking:consultar"],
	},
	{
		prefix: "/panel/auditoria",
		roles: ["DIR-E", "ADM-S", "SIS-O"],
		requiredPermissions: ["auditoria:consultar"],
	},
	{
		prefix: "/panel/administracion",
		roles: ["ADM-S", "SIS-O"],
		requiredPermissions: [
			"administracion:acceder",
			"roles:gestionar",
			"permisos:consultar",
			"usuarios:gestionar",
			"catalogos:gestionar",
		],
	},
];

export function normalizePathname(pathname: string): string {
	const base = pathname.split("?")[0] ?? pathname;
	if (base.length > 1 && base.endsWith("/")) {
		return base.slice(0, -1);
	}
	return base;
}

function matchRouteRule(pathname: string): RouteRule | null {
	const path = normalizePathname(pathname);

	let match: RouteRule | null = null;
	for (const rule of ROUTE_RULES) {
		const matches = rule.exact ? path === rule.prefix : path.startsWith(rule.prefix);
		if (!matches) {
			continue;
		}

		if (!match || rule.prefix.length > match.prefix.length) {
			match = rule;
		}
	}

	return match;
}

export function getRequiredRoles(pathname: string): WorkspaceRole[] | null {
	return matchRouteRule(pathname)?.roles ?? null;
}

/**
 * Unknown `/panel/**` routes are allowed so the "section under construction"
 * placeholder can render. Known routes enforce their role list and, when
 * `grantedPermissions` is supplied, the dynamic permission matrix of the role.
 */
export function isRouteAllowed(
	pathname: string,
	role: WorkspaceRole,
	grantedPermissions?: ReadonlySet<string>
): boolean {
	const rule = matchRouteRule(pathname);
	if (!rule) {
		return true;
	}

	if (!grantedPermissions || role === "SIS-O" || !rule.requiredPermissions) {
		return rule.roles.includes(role);
	}

	return rule.requiredPermissions.some((permission) => grantedPermissions.has(permission));
}
