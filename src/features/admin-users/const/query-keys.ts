export const ADMIN_USERS_QUERY_KEY = ["admin-users"] as const;

export function adminUserDetailQueryKey(id: number) {
	return [...ADMIN_USERS_QUERY_KEY, "detail", id] as const;
}

export function adminUserRolesQueryKey(userId: number, filters?: Record<string, unknown>) {
	return [...ADMIN_USERS_QUERY_KEY, "roles", userId, filters] as const;
}
