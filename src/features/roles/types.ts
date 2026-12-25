import type { LucideIcon } from "lucide-react";

import type { PaginatedResponse } from "@/types";

export type RoleCategoryId = "public" | "institutional" | "leadership";

export type RoleAccessLevel = "public" | "external" | "institutional" | "strategic";

export interface RoleCategory {
	id: RoleCategoryId;
	title: string;
	description: string;
}

export interface SystemRole {
	code: string;
	name: string;
	category: RoleCategoryId;
	summary: string;
	capabilities: readonly string[];
	boundaries: readonly string[];
	access: RoleAccessLevel;
	accessLabel: string;
	requestable?: boolean;
	featured?: boolean;
	icon: LucideIcon;
}

export type CapabilityLevel = "full" | "partial" | "none";

export interface CapabilityRow {
	capability: string;
	levels: Record<string, CapabilityLevel>;
}

// ============================================================================
// Tipos reales del backend (endpoints /api/roles/ y /api/roles/permisos/)
// ============================================================================

export interface BackendPermiso {
	permission_id: number;
	code: string;
	description: string | null;
}

export interface BackendRole {
	role_id: number;
	code: string;
	full_name: string;
	description: string | null;
	is_active: boolean;
	is_assignable: boolean;
	display_order: number;
	permissions?: BackendPermiso[];
}

export type BackendRoleListItem = BackendRole;

export interface BackendRoleFilters {
	search?: string;
	is_active?: boolean;
	is_assignable?: boolean;
	include_inactive?: boolean;
	page?: number;
	page_size?: number;
}

export interface BackendRoleCreate {
	code: string;
	full_name: string;
	description?: string | null;
	is_active?: boolean;
	is_assignable?: boolean;
	display_order?: number;
}

export interface BackendRoleUpdate {
	code?: string;
	full_name?: string;
	description?: string | null;
	is_active?: boolean;
	is_assignable?: boolean;
	display_order?: number;
}

export interface BackendPermisoFilters {
	search?: string;
	page?: number;
	page_size?: number;
}

export interface BackendPermisoCreate {
	code: string;
	description?: string | null;
}

export interface BackendPermisoUpdate {
	code?: string;
	description?: string | null;
}

export interface BackendPermissionsInput {
	permission_ids: number[];
}

export type BackendPaginated<T> = PaginatedResponse<T>;
