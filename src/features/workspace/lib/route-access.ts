import { WORKSPACE_ROLE_CODES } from "../const/roles";
import type { WorkspaceRole } from "../types";

interface RouteRule {
	prefix: string;
	roles: WorkspaceRole[];
	exact?: boolean;
}

const ROUTE_RULES: RouteRule[] = [
	{ prefix: "/panel", roles: WORKSPACE_ROLE_CODES, exact: true },
	{ prefix: "/panel/administracion", roles: ["ADM-S"] },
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

export function isRouteAllowed(pathname: string, role: WorkspaceRole): boolean {
	const rule = matchRouteRule(pathname);
	if (!rule) {
		return true;
	}
	return rule.roles.includes(role);
}
