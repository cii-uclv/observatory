/**
 * Roles Service
 *
 * Data layer for roles and atomic permissions against the real backend.
 * Endpoints:
 * - GET/POST /api/roles/ and GET/PUT/DELETE /api/roles/{id}/
 * - GET/POST/PUT/DELETE /api/roles/{id}/permisos/
 * - GET/POST /api/roles/permisos/ and GET/PUT/DELETE /api/roles/permisos/{id}/
 */

import { ApiError, defaultClient } from "@/lib/api/api-client";
import { API_ENDPOINTS } from "@/lib/constants";

import type {
	BackendPaginated,
	BackendPermiso,
	BackendPermisoCreate,
	BackendPermisoFilters,
	BackendPermisoUpdate,
	BackendPermissionsInput,
	BackendRole,
	BackendRoleCreate,
	BackendRoleFilters,
	BackendRoleUpdate,
} from "../types";

type Envelope<T> = { code: number; status: string; message: string; data: T };

function toParams(
	filters?: BackendRoleFilters
): Record<string, string | number | boolean | null | undefined> {
	const params: Record<string, string | number | boolean | null | undefined> = {};

	if (filters?.search !== undefined) params.search = filters.search;
	if (filters?.is_active !== undefined) params.is_active = filters.is_active;
	if (filters?.is_assignable !== undefined) params.is_assignable = filters.is_assignable;
	if (filters?.include_inactive !== undefined) params.include_inactive = filters.include_inactive;
	if (filters?.page !== undefined) params.page = filters.page;
	if (filters?.page_size !== undefined) params.page_size = filters.page_size;

	return params;
}

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export async function listRoles(
	filters?: BackendRoleFilters
): Promise<BackendPaginated<BackendRole>> {
	try {
		const envelope = await defaultClient.get<Envelope<BackendPaginated<BackendRole>>>(
			`${API_ENDPOINTS.ROLES}/`,
			{ params: toParams(filters), raw: true }
		);

		return envelope.data;
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error fetching roles:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function getRole(id: number): Promise<BackendRole> {
	try {
		return defaultClient.get<BackendRole>(`${API_ENDPOINTS.ROLES}/${id}/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Rol no encontrado");
		}
		throw error;
	}
}

export async function createRole(data: BackendRoleCreate): Promise<BackendRole> {
	try {
		return defaultClient.post<BackendRole>(`${API_ENDPOINTS.ROLES}/`, data);
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error creating role:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function updateRole(id: number, data: BackendRoleUpdate): Promise<BackendRole> {
	try {
		return defaultClient.put<BackendRole>(`${API_ENDPOINTS.ROLES}/${id}/`, data);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Rol no encontrado");
		}
		throw error;
	}
}

export async function deleteRole(id: number): Promise<void> {
	try {
		await defaultClient.delete(`${API_ENDPOINTS.ROLES}/${id}/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Rol no encontrado");
		}
		throw error;
	}
}

// ---------------------------------------------------------------------------
// Permisos por rol
// ---------------------------------------------------------------------------

export async function listRolePermissions(id: number): Promise<BackendPermiso[]> {
	try {
		return defaultClient.get<BackendPermiso[]>(`${API_ENDPOINTS.ROLES}/${id}/permisos/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Rol no encontrado");
		}
		throw error;
	}
}

export async function assignRolePermissions(
	id: number,
	permissionIds: number[]
): Promise<BackendPermiso[]> {
	const data: BackendPermissionsInput = { permission_ids: permissionIds };
	return defaultClient.post<BackendPermiso[]>(`${API_ENDPOINTS.ROLES}/${id}/permisos/`, data);
}

export async function revokeRolePermissions(
	id: number,
	permissionIds: number[]
): Promise<BackendPermiso[]> {
	const data: BackendPermissionsInput = { permission_ids: permissionIds };
	return defaultClient.request<BackendPermiso[]>(
		"DELETE",
		`${API_ENDPOINTS.ROLES}/${id}/permisos/`,
		data
	);
}

export async function syncRolePermissions(
	id: number,
	permissionIds: number[]
): Promise<BackendPermiso[]> {
	const data: BackendPermissionsInput = { permission_ids: permissionIds };
	return defaultClient.put<BackendPermiso[]>(`${API_ENDPOINTS.ROLES}/${id}/permisos/`, data);
}

// ---------------------------------------------------------------------------
// Permisos (catálogo atómico)
// ---------------------------------------------------------------------------

export async function listPermisos(
	filters?: BackendPermisoFilters
): Promise<BackendPaginated<BackendPermiso>> {
	try {
		const params: Record<string, string | number | boolean | null | undefined> = {};

		if (filters?.search !== undefined) params.search = filters.search;
		if (filters?.page !== undefined) params.page = filters.page;
		if (filters?.page_size !== undefined) params.page_size = filters.page_size;

		const envelope = await defaultClient.get<Envelope<BackendPaginated<BackendPermiso>>>(
			`${API_ENDPOINTS.ROLE_PERMISOS}/`,
			{ params, raw: true }
		);

		return envelope.data;
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error fetching permisos:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function getPermiso(id: number): Promise<BackendPermiso> {
	try {
		return defaultClient.get<BackendPermiso>(`${API_ENDPOINTS.ROLE_PERMISOS}/${id}/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Permiso no encontrado");
		}
		throw error;
	}
}

export async function createPermiso(data: BackendPermisoCreate): Promise<BackendPermiso> {
	try {
		return defaultClient.post<BackendPermiso>(`${API_ENDPOINTS.ROLE_PERMISOS}/`, data);
	} catch (error) {
		if (error instanceof ApiError) {
			console.error("Error creating permiso:", {
				type: error.type,
				status: error.status,
				message: error.message,
			});
		}
		throw error;
	}
}

export async function updatePermiso(
	id: number,
	data: BackendPermisoUpdate
): Promise<BackendPermiso> {
	try {
		return defaultClient.put<BackendPermiso>(`${API_ENDPOINTS.ROLE_PERMISOS}/${id}/`, data);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Permiso no encontrado");
		}
		throw error;
	}
}

export async function deletePermiso(id: number): Promise<void> {
	try {
		await defaultClient.delete(`${API_ENDPOINTS.ROLE_PERMISOS}/${id}/`);
	} catch (error) {
		if (error instanceof ApiError && error.status === 404) {
			throw new Error("Permiso no encontrado");
		}
		throw error;
	}
}
