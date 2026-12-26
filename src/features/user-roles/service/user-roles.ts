/**
 * User-Role Assignment Service
 *
 * Data layer for user–role assignments with temporal validity.
 * Endpoints:
 * - GET/POST /api/user-roles/
 * - GET/PATCH/DELETE /api/user-roles/{assignment_id}/
 * - GET /api/users/{id}/roles/
 */

import { ApiError, defaultClient } from "@/lib/api/api-client";
import { API_ENDPOINTS } from "@/lib/constants";
import type { PaginatedResponse } from "@/types";

import type {
	RoleOption,
	UserOption,
	UserRoleAssignment,
	UserRoleAssignmentCreate,
	UserRoleAssignmentFilters,
	UserRoleAssignmentPage,
	UserRoleAssignmentUpdate,
	UserRoleRevokeInput,
} from "../types";

type Envelope<T> = { code: number; status: string; message: string; data: T };

function toParams(
	filters?: UserRoleAssignmentFilters
): Record<string, string | number | boolean | null | undefined> {
	const params: Record<string, string | number | boolean | null | undefined> = {};

	if (filters?.user_id !== undefined) params.user_id = filters.user_id;
	if (filters?.role_id !== undefined) params.role_id = filters.role_id;
	if (filters?.is_active !== undefined) params.is_active = filters.is_active;
	if (filters?.temporal_status !== undefined) params.temporal_status = filters.temporal_status;
	if (filters?.search !== undefined) params.search = filters.search;
	if (filters?.ordering !== undefined) params.ordering = filters.ordering;
	if (filters?.page !== undefined) params.page = filters.page;
	if (filters?.page_size !== undefined) params.page_size = filters.page_size;

	return params;
}

export async function listUserRoleAssignments(
	filters?: UserRoleAssignmentFilters
): Promise<UserRoleAssignmentPage> {
	try {
		const envelope = await defaultClient.get<Envelope<UserRoleAssignmentPage>>(
			`${API_ENDPOINTS.USER_ROLES}/`,
			{ params: toParams(filters), raw: true }
		);

		return envelope.data;
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error fetching user-role assignments:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function getUserRoleAssignment(id: number): Promise<UserRoleAssignment> {
	try {
		return defaultClient.get<UserRoleAssignment>(`${API_ENDPOINTS.USER_ROLES}/${id}/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Asignación no encontrada");
		}
		throw error;
	}
}

export async function createUserRoleAssignment(
	data: UserRoleAssignmentCreate
): Promise<UserRoleAssignment[]> {
	try {
		return defaultClient.post<UserRoleAssignment[]>(`${API_ENDPOINTS.USER_ROLES}/`, data);
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error creating user-role assignment:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function updateUserRoleAssignment(
	id: number,
	data: UserRoleAssignmentUpdate
): Promise<UserRoleAssignment> {
	try {
		return defaultClient.patch<UserRoleAssignment>(`${API_ENDPOINTS.USER_ROLES}/${id}/`, data);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Asignación no encontrada");
		}
		throw error;
	}
}

export async function deleteUserRoleAssignment(
	id: number,
	reason?: string | null
): Promise<UserRoleAssignment> {
	try {
		const body: UserRoleRevokeInput = reason ? { reason } : {};
		return defaultClient.request<UserRoleAssignment>(
			"DELETE",
			`${API_ENDPOINTS.USER_ROLES}/${id}/`,
			body
		);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Asignación no encontrada");
		}
		throw error;
	}
}

export async function listUserRolesByUser(
	userId: number,
	filters?: Omit<UserRoleAssignmentFilters, "user_id">
): Promise<UserRoleAssignmentPage> {
	try {
		const envelope = await defaultClient.get<Envelope<UserRoleAssignmentPage>>(
			`${API_ENDPOINTS.USERS}/${userId}/roles/`,
			{ params: toParams(filters), raw: true }
		);

		return envelope.data;
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error fetching roles for user:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function listUserOptions(search?: string): Promise<UserOption[]> {
	const trimmed = search?.trim();
	const envelope = await defaultClient.get<Envelope<PaginatedResponse<UserOption>>>(
		`${API_ENDPOINTS.USERS}/`,
		{
			params: {
				search: trimmed || undefined,
				page_size: 100,
			},
			raw: true,
		}
	);

	return envelope.data.results;
}

export async function getUserOption(id: number): Promise<UserOption> {
	return defaultClient.get<UserOption>(`${API_ENDPOINTS.USERS}/${id}/`);
}

export async function listRoleOptions(options?: {
	search?: string;
	assignableOnly?: boolean;
}): Promise<RoleOption[]> {
	const params: Record<string, string | number | boolean | null | undefined> = {
		is_active: true,
		page_size: 100,
	};
	const trimmed = options?.search?.trim();
	if (trimmed) params.search = trimmed;
	if (options?.assignableOnly) params.is_assignable = true;

	const envelope = await defaultClient.get<Envelope<PaginatedResponse<RoleOption>>>(
		`${API_ENDPOINTS.ROLES}/`,
		{ params, raw: true }
	);

	return envelope.data.results;
}
