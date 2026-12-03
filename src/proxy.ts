/**
 * Route guard (Next.js 16 `proxy` convention).
 *
 * Only checks for the presence of the HttpOnly access cookie; token
 * validity is always decided by the backend. The refresh cookie is scoped
 * to `/api/auth/`, so it cannot be refreshed from here.
 */

import { type NextRequest, NextResponse } from "next/server";

const ACCESS_TOKEN_COOKIE = "access_token";

const WORKSPACE_PREFIX = "/panel";

const LEGACY_PROTECTED_PREFIXES = ["/modules", "/users", "/intranet_acces"] as const;

function isWorkspacePath(pathname: string): boolean {
	return pathname === WORKSPACE_PREFIX || pathname.startsWith(`${WORKSPACE_PREFIX}/`);
}

function isLegacyProtectedPath(pathname: string): boolean {
	return LEGACY_PROTECTED_PREFIXES.some(
		(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
	);
}

export function proxy(request: NextRequest): NextResponse {
	const { pathname, search } = request.nextUrl;

	if (request.cookies.has(ACCESS_TOKEN_COOKIE)) {
		return NextResponse.next();
	}

	const next = `${pathname}${search}`;

	if (isWorkspacePath(pathname)) {
		const loginUrl = request.nextUrl.clone();
		loginUrl.pathname = "/login";
		loginUrl.search = "";
		loginUrl.searchParams.set("next", next);
		return NextResponse.redirect(loginUrl);
	}

	if (isLegacyProtectedPath(pathname)) {
		const recoverUrl = request.nextUrl.clone();
		recoverUrl.pathname = "/auth/recover";
		recoverUrl.search = "";
		recoverUrl.searchParams.set("next", next);
		return NextResponse.redirect(recoverUrl);
	}

	return NextResponse.next();
}

export const config = {
	matcher: ["/panel/:path*", "/modules/:path*", "/users/:path*", "/intranet_acces/:path*"],
};
