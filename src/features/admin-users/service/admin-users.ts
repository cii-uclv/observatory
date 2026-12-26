/**
 * Admin Users Service
 *
 * Data layer for administrative user operations against the real backend.
 * Responses are wrapped in { code, status, message, data }; paginated
 * endpoints return { count, total_pages, current_page, next_page, prev_page, results }.
 */

import { defaultClient } from "@/lib/api/api-client";
import { API_ENDPOINTS } from "@/lib/constants";

import type {
	AdminUser,
	AdminUserFilters,
	AdminUserPage,
	AdminUserRoleFilters,
	AdminUserRolePage,
	CreateAdminUserInput,
	UpdateAdminUserInput,
} from "../types";

type Envelope<T> = { code: number; status: string; message: string; data: T };

function toUserParams(
	filters?: AdminUserFilters
): Record<string, string | number | boolean | null | undefined> {
	const params: Record<string, string | number | boolean | null | undefined> = {};

	if (filters?.search !== undefined) params.search = filters.search;
	if (filters?.is_active !== undefined) params.is_active = filters.is_active;
	if (filters?.is_staff !== undefined) params.is_staff = filters.is_staff;
	if (filters?.is_superuser !== undefined) params.is_superuser = filters.is_superuser;
	if (filters?.include_inactive !== undefined) params.include_inactive = filters.include_inactive;
	if (filters?.page !== undefined) params.page = filters.page;
	if (filters?.page_size !== undefined) params.page_size = filters.page_size;

	return params;
}

function toUserRoleParams(
	filters?: AdminUserRoleFilters
): Record<string, string | number | boolean | null | undefined> {
	const params: Record<string, string | number | boolean | null | undefined> = {};

	if (filters?.search !== undefined) params.search = filters.search;
	if (filters?.is_active !== undefined) params.is_active = filters.is_active;
	if (filters?.temporal_status !== undefined) params.temporal_status = filters.temporal_status;
	if (filters?.ordering !== undefined) params.ordering = filters.ordering;
	if (filters?.page !== undefined) params.page = filters.page;
	if (filters?.page_size !== undefined) params.page_size = filters.page_size;

	return params;
}

export async function listAdminUsers(filters?: AdminUserFilters): Promise<AdminUserPage> {
	const envelope = await defaultClient.get<Envelope<AdminUserPage>>(`${API_ENDPOINTS.USERS}/`, {
		params: toUserParams(filters),
		raw: true,
	});

	return envelope.data;
}

export async function getAdminUser(id: number): Promise<AdminUser> {
	return defaultClient.get<AdminUser>(`${API_ENDPOINTS.USERS}/${id}/`);
}

export async function createAdminUser(data: CreateAdminUserInput): Promise<AdminUser> {
	return defaultClient.post<AdminUser>(`${API_ENDPOINTS.USERS}/`, data);
}

export async function updateAdminUser(id: number, data: UpdateAdminUserInput): Promise<AdminUser> {
	return defaultClient.patch<AdminUser>(`${API_ENDPOINTS.USERS}/${id}/`, data);
}

export async function deleteAdminUser(id: number): Promise<void> {
	await defaultClient.delete<void>(`${API_ENDPOINTS.USERS}/${id}/`);
}

export async function listAdminUserRoles(
	userId: number,
	filters?: AdminUserRoleFilters
): Promise<AdminUserRolePage> {
	const envelope = await defaultClient.get<Envelope<AdminUserRolePage>>(
		`${API_ENDPOINTS.USERS}/${userId}/roles/`,
		{ params: toUserRoleParams(filters), raw: true }
	);

	return envelope.data;
}
