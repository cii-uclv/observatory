/**
 * Global Constants
 *
 * Application-wide constants.
 */

/**
 * API endpoints
 *
 * Central source of truth for every backend path used by the app. Services
 * must consume these constants/builders instead of concatenating segments.
 */
const USERS_BASE = "/users";
const USER_ROLES_BASE = "/user-roles";
const ROLES_BASE = "/roles";
const ROLE_PERMISOS_BASE = "/roles/permisos";

export const API_ENDPOINTS = {
	USERS: {
		LIST: USERS_BASE,
		DETAIL: (id: number) => `${USERS_BASE}/${id}`,
		ROLES: (userId: number) => `${USERS_BASE}/${userId}/roles`,
	},
	USER_ROLES: {
		LIST: USER_ROLES_BASE,
		DETAIL: (id: number) => `${USER_ROLES_BASE}/${id}`,
		PROFILES: (userId: number) => `${USER_ROLES_BASE}/profiles/${userId}`,
		PROFILE: (userId: number, roleCode: string) =>
			`${USER_ROLES_BASE}/profiles/${userId}/${roleCode}`,
	},
	ROLES: {
		LIST: ROLES_BASE,
		DETAIL: (id: number) => `${ROLES_BASE}/${id}`,
		PERMISOS: (id: number) => `${ROLES_BASE}/${id}/permisos`,
	},
	ROLE_PERMISOS: {
		LIST: ROLE_PERMISOS_BASE,
		DETAIL: (id: number) => `${ROLE_PERMISOS_BASE}/${id}`,
	},
	AUTH: {
		LOGIN: "/auth/login",
		REGISTER: "/auth/signup",
		REFRESH: "/auth/refresh",
		LOGOUT: "/auth/logout",
		ME: "/auth/me",
	},
	BILLING: "/billing",
} as const;

/**
 * Cache tags for Next.js revalidation
 */
export const CACHE_TAGS = {
	USERS: "users",
	AUTH: "auth",
	BILLING: "billing",
} as const;

/**
 * Cache revalidation times (in seconds)
 */
export const CACHE_REVALIDATE = {
	SHORT: 60, // 1 minute
	MEDIUM: 3600, // 1 hour
	LONG: 86400, // 24 hours
} as const;

/**
 * Pagination defaults
 */
export const PAGINATION = {
	DEFAULT_PAGE_SIZE: 20,
	MAX_PAGE_SIZE: 100,
} as const;
