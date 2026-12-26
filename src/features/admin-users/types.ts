/**
 * Admin Users Types
 *
 * Contrato real del backend para la gestión administrativa de usuarios:
 * GET/POST /api/users/, GET/PATCH/DELETE /api/users/{id}/ y
 * GET /api/users/{id}/roles/.
 */

import type { PaginatedResponse, UserRoleAssignment, UserRoleTemporalStatus } from "@/types";

export interface AdminUser {
	user_id: number;
	username: string;
	email: string;
	first_name: string;
	last_name: string;
	phone: string | null;
	birth_date: string | null;
	address: string | null;
	is_active: boolean;
	is_staff: boolean;
	is_superuser: boolean;
	date_joined: string;
	created_at: string;
	updated_at: string | null;
	last_login: string | null;
}

export type AdminUserPage = PaginatedResponse<AdminUser>;

export type AdminUserRolePage = PaginatedResponse<UserRoleAssignment>;

export interface AdminUserFilters {
	search?: string;
	is_active?: boolean;
	is_staff?: boolean;
	is_superuser?: boolean;
	include_inactive?: boolean;
	page?: number;
	page_size?: number;
}

export interface AdminUserRoleFilters {
	search?: string;
	is_active?: boolean;
	temporal_status?: UserRoleTemporalStatus;
	ordering?: "recent" | "role_priority";
	page?: number;
	page_size?: number;
}

export interface AdminUserFormValues {
	username: string;
	email: string;
	password: string;
	first_name: string;
	last_name: string;
	phone: string;
	birth_date: string;
	address: string;
	is_active: boolean;
	is_staff: boolean;
	is_superuser: boolean;
}

export interface CreateAdminUserInput {
	username: string;
	email: string;
	password: string;
	first_name: string;
	last_name: string;
	phone?: string | null;
	birth_date?: string | null;
	address?: string | null;
	is_active?: boolean;
	is_staff?: boolean;
	is_superuser?: boolean;
}

export interface UpdateAdminUserInput {
	username?: string;
	email?: string;
	password?: string;
	first_name?: string;
	last_name?: string;
	phone?: string | null;
	birth_date?: string | null;
	address?: string | null;
	is_active?: boolean;
	is_staff?: boolean;
	is_superuser?: boolean;
}

export interface AdminUserFieldErrors {
	username?: string;
	email?: string;
	password?: string;
	first_name?: string;
	last_name?: string;
	phone?: string;
	birth_date?: string;
	address?: string;
	is_active?: string;
	is_staff?: string;
	is_superuser?: string;
	submit?: string;
}

export type AdminUserStatusFilter = "active" | "inactive" | "all";

export interface AdminUserListFilters {
	search: string;
	status: AdminUserStatusFilter;
	staff: "" | "true" | "false";
	superuser: "" | "true" | "false";
}
