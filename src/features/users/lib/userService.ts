/**
 * User Service
 *
 * Data layer for user operations against the real backend.
 * Responses are wrapped in { code, status, message, data }; paginated
 * endpoints return { count, total_pages, current_page, next_page, prev_page, results }.
 */

import { ApiError, defaultClient } from "@/lib/api/api-client";
import { API_ENDPOINTS } from "@/lib/constants";

import type {
	BackendUser,
	BackendUserPage,
	CreateUserDto,
	UpdateUserDto,
	UpdateUserPasswordDto,
	UserFilters,
	UserRoleAssignmentPage,
	UserRolesByUserFilters,
} from "../types";

type Envelope<T> = { code: number; status: string; message: string; data: T };

function toUserParams(
	filters?: UserFilters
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
	filters?: UserRolesByUserFilters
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

export const userService = {
	async getUsers(filters?: UserFilters): Promise<BackendUser[]> {
		const page = await userService.getUsersPaginated(filters);
		return page.users;
	},

	async getUsersPaginated(
		filters?: UserFilters
	): Promise<{ users: BackendUser[]; page: BackendUserPage }> {
		try {
			const isServer = typeof window === "undefined";
			const envelope = await defaultClient.get<Envelope<BackendUserPage>>(
				`${API_ENDPOINTS.USERS}/`,
				{
					params: toUserParams(filters),
					...(isServer && {
						next: {
							tags: ["users"],
							revalidate: 3600,
						},
					}),
					raw: true,
				}
			);

			return {
				users: envelope.data.results,
				page: envelope.data,
			};
		} catch (error) {
			if (error instanceof ApiError) {
				console.error("Error fetching users (paginated):", {
					type: error.type,
					status: error.status,
					message: error.message,
				});
			}
			throw error;
		}
	},

	async getUserById(id: string | number): Promise<BackendUser> {
		try {
			const isServer = typeof window === "undefined";
			return await defaultClient.get<BackendUser>(`${API_ENDPOINTS.USERS}/${id}/`, {
				...(isServer && {
					next: {
						tags: ["users", `user-${id}`],
						revalidate: 3600,
					},
				}),
			});
		} catch (error) {
			if (error instanceof ApiError) {
				if (error.status === 404) {
					throw new Error("Usuario no encontrado");
				}
				throw new Error(`No se pudo obtener el usuario: ${error.message}`);
			}
			throw error;
		}
	},

	async createUser(dto: CreateUserDto): Promise<BackendUser> {
		try {
			return await defaultClient.post<BackendUser>(`${API_ENDPOINTS.USERS}/`, dto);
		} catch (error) {
			if (error instanceof ApiError) {
				console.error("Error creating user:", {
					type: error.type,
					status: error.status,
					message: error.message,
				});
			}
			throw error;
		}
	},

	async updateUser(id: string | number, dto: UpdateUserDto): Promise<BackendUser> {
		try {
			return await defaultClient.patch<BackendUser>(`${API_ENDPOINTS.USERS}/${id}/`, dto);
		} catch (error) {
			if (error instanceof ApiError) {
				console.error("Error updating user:", {
					type: error.type,
					status: error.status,
					message: error.message,
				});
			}
			throw error;
		}
	},

	async updateUserPassword(id: string | number, dto: UpdateUserPasswordDto): Promise<BackendUser> {
		return userService.updateUser(id, { password: dto.password });
	},

	async deleteUser(id: string | number): Promise<void> {
		try {
			await defaultClient.delete(`${API_ENDPOINTS.USERS}/${id}/`);
		} catch (error) {
			if (error instanceof ApiError) {
				console.error("Error deleting user:", {
					type: error.type,
					status: error.status,
					message: error.message,
				});
			}
			throw error;
		}
	},

	async getUserRoles(
		id: string | number,
		filters?: UserRolesByUserFilters
	): Promise<UserRoleAssignmentPage> {
		try {
			const envelope = await defaultClient.get<Envelope<UserRoleAssignmentPage>>(
				`${API_ENDPOINTS.USERS}/${id}/roles/`,
				{ params: toUserRoleParams(filters), raw: true }
			);

			return envelope.data;
		} catch (error) {
			if (error instanceof ApiError) {
				console.error("Error fetching user roles:", {
					type: error.type,
					status: error.status,
					message: error.message,
				});
			}
			throw error;
		}
	},
};
