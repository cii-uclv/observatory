/**
 * User-Role Types
 *
 * Contrato real del backend para asignaciones usuario–rol con vigencia
 * temporal y perfiles satélite.
 */

import type {
	PaginatedResponse,
	UserRoleActorSummary,
	UserRoleAssignment,
	UserRoleRoleSummary,
	UserRoleTemporalStatus,
	UserRoleUserSummary,
} from "@/types";

export type { UserRoleActorSummary, UserRoleAssignment, UserRoleRoleSummary, UserRoleUserSummary };

export type ProfileRoleCode = "DIR-E" | "ANA-S" | "INV-E" | "GES-I" | "ESP-T" | "COM-C";

export type RoleCode = ProfileRoleCode | "ADM-S";

export type TemporalStatus = UserRoleTemporalStatus;

export type UserRoleAssignmentPage = PaginatedResponse<UserRoleAssignment>;

export interface UserOption {
	user_id: number;
	username: string;
	email: string;
	first_name: string;
	last_name: string;
	is_active?: boolean;
}

export interface RoleOption {
	role_id: number;
	code: string;
	full_name: string;
	display_order: number;
	is_active: boolean;
	is_assignable: boolean;
}

export interface UserRoleAssignmentFilters {
	user_id?: number;
	role_id?: number;
	is_active?: boolean;
	temporal_status?: TemporalStatus;
	search?: string;
	ordering?: "recent" | "role_priority";
	page?: number;
	page_size?: number;
}

// ============================================================================
// Perfiles satélite
// ============================================================================

export interface ProfileInputDirE {
	level?: string | null;
}

export interface ProfileInputAnaS {
	analyst_type?: "senior" | "tecnico" | null;
	specialty?: string | null;
}

export interface ProfileInputInvE {
	institution?: string | null;
	academic_degree?: string | null;
}

export interface ProfileInputGesI {
	managed_taxonomies?: unknown;
	assigned_sources?: unknown;
	normalization_level?: string | null;
}

export type ProfileInputEspT = Record<string, never>;

export interface ProfileInputComC {
	editorial_lines?: string | null;
	validation_level?: string | null;
}

export type ProfileInputPayload =
	| ProfileInputDirE
	| ProfileInputAnaS
	| ProfileInputInvE
	| ProfileInputGesI
	| ProfileInputEspT
	| ProfileInputComC;

export type ProfileInput =
	| { role_code: "DIR-E"; data: ProfileInputDirE }
	| { role_code: "ANA-S"; data: ProfileInputAnaS }
	| { role_code: "INV-E"; data: ProfileInputInvE }
	| { role_code: "GES-I"; data: ProfileInputGesI }
	| { role_code: "ESP-T"; data: ProfileInputEspT }
	| { role_code: "COM-C"; data: ProfileInputComC };

export type RoleProfilesInput = Partial<Record<RoleCode, ProfileInputPayload>>;

export interface UserRoleAssignmentCreate {
	user_id: number;
	role_profiles: RoleProfilesInput;
	expires_at?: string | null;
	assignment_reason: string;
}

export interface UserRoleAssignmentUpdate {
	expires_at?: string | null;
	is_active?: boolean;
	assignment_reason?: string;
}

export interface UserRoleRevokeInput {
	reason?: string | null;
}

export interface ProfileDirE {
	executive_info_id: number;
	user_id: number;
	level: string | null;
}

export interface ProfileAnaS {
	analyst_info_id: number;
	user_id: number;
	analyst_type: string | null;
	specialty: string | null;
}

export interface ProfileInvE {
	researcher_info_id: number;
	user_id: number;
	institution: string | null;
	academic_degree: string | null;
	reputation_credits: number;
	discrepancies_won: number;
	discrepancies_lost: number;
	proposed_sources: number;
	sources_rejected_relevance: number;
	sources_rejected_technical: number;
	downloaded_reports: number;
	abandoned_requests: number;
	created_requests: number;
	last_activity: string | null;
}

export interface ProfileGesI {
	information_manager_info_id: number;
	user_id: number;
	managed_taxonomies: unknown;
	assigned_sources: unknown;
	normalization_level: string | null;
}

export interface ProfileEspT {
	expert_info_id: number;
	user_id: number;
}

export interface ProfileComC {
	communicator_info_id: number;
	user_id: number;
	editorial_lines: string | null;
	validation_level: string | null;
}

export type ProfileData =
	| ProfileDirE
	| ProfileAnaS
	| ProfileInvE
	| ProfileGesI
	| ProfileEspT
	| ProfileComC;

export type UserRoleProfile =
	| { role_code: "DIR-E"; user_id: number; profile: ProfileDirE }
	| { role_code: "ANA-S"; user_id: number; profile: ProfileAnaS }
	| { role_code: "INV-E"; user_id: number; profile: ProfileInvE }
	| { role_code: "GES-I"; user_id: number; profile: ProfileGesI }
	| { role_code: "ESP-T"; user_id: number; profile: ProfileEspT }
	| { role_code: "COM-C"; user_id: number; profile: ProfileComC };

export type UserRoleProfileList = UserRoleProfile[];
