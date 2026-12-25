/**
 * User Utilities
 */

import type { User, UserFilters } from "../types";

export function getUserDisplayName(user: User): string {
	const fullName = `${user.first_name} ${user.last_name}`.trim();
	return fullName || user.username;
}

export function applyUserFilters(users: User[], filters: UserFilters): User[] {
	let filtered = [...users];

	if (filters.search) {
		const searchLower = filters.search.toLowerCase();
		filtered = filtered.filter(
			(user) =>
				user.username.toLowerCase().includes(searchLower) ||
				user.email.toLowerCase().includes(searchLower) ||
				user.first_name.toLowerCase().includes(searchLower) ||
				user.last_name.toLowerCase().includes(searchLower)
		);
	}

	if (filters.is_active !== undefined) {
		filtered = filtered.filter((user) => user.is_active === filters.is_active);
	}

	if (filters.is_staff !== undefined) {
		filtered = filtered.filter((user) => user.is_staff === filters.is_staff);
	}

	if (filters.is_superuser !== undefined) {
		filtered = filtered.filter((user) => user.is_superuser === filters.is_superuser);
	}

	return filtered;
}

export function sortUsers(
	users: User[],
	sortBy: "name" | "email" | "createdAt",
	sortOrder: "asc" | "desc" = "asc"
): User[] {
	const sorted = [...users].sort((a, b) => {
		const aValue =
			sortBy === "name"
				? getUserDisplayName(a).toLowerCase()
				: sortBy === "email"
					? a.email.toLowerCase()
					: a.created_at;
		const bValue =
			sortBy === "name"
				? getUserDisplayName(b).toLowerCase()
				: sortBy === "email"
					? b.email.toLowerCase()
					: b.created_at;

		if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
		if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
		return 0;
	});

	return sorted;
}

export function isUserActive(user: User): boolean {
	return user.is_active;
}
