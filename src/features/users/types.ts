/**
 * User Types
 *
 * Contrato real del backend de usuarios (GET/POST /api/users/ y
 * GET/PATCH/DELETE /api/users/{id}/).
 */

import type { PaginatedResponse, UserRoleAssignment } from "@/types";

export interface BackendUser {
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

export type User = BackendUser;

export type BackendUserPage = PaginatedResponse<BackendUser>;

export type UserRoleAssignmentPage = PaginatedResponse<UserRoleAssignment>;

export interface UserFilters {
	search?: string;
	is_active?: boolean;
	is_staff?: boolean;
	is_superuser?: boolean;
	include_inactive?: boolean;
	page?: number;
	page_size?: number;
}

export interface UserRolesByUserFilters {
	search?: string;
	is_active?: boolean;
	temporal_status?: "VIGENTE" | "VENCIDO" | "INACTIVO";
	ordering?: "recent" | "role_priority";
	page?: number;
	page_size?: number;
}

export interface CreateUserDto {
	username: string;
	email: string;
	password: string;
	first_name: string;
	last_name: string;
	phone?: string | null;
	birth_date?: string | null;
	address?: string | null;
	is_staff?: boolean;
	is_superuser?: boolean;
	is_active?: boolean;
}

export interface UpdateUserDto {
	username?: string;
	email?: string;
	password?: string;
	first_name?: string;
	last_name?: string;
	phone?: string | null;
	birth_date?: string | null;
	address?: string | null;
	is_staff?: boolean;
	is_superuser?: boolean;
	is_active?: boolean;
}

export interface UpdateUserPasswordDto {
	password: string;
}
