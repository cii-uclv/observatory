export type UserRoleTemporalStatus = "VIGENTE" | "VENCIDO" | "INACTIVO";

export interface UserRoleUserSummary {
	user_id: number;
	username: string;
	email: string;
	first_name: string;
	last_name: string;
}

export interface UserRoleRoleSummary {
	role_id: number;
	code: string;
	full_name: string;
	display_order: number;
	is_active: boolean;
}

export interface UserRoleActorSummary {
	user_id: number;
	username: string;
}

export interface UserRoleAssignment {
	assignment_id: number;
	user: UserRoleUserSummary;
	role: UserRoleRoleSummary;
	assigned_at: string;
	expires_at: string | null;
	is_active: boolean;
	assignment_reason: string;
	temporal_status: UserRoleTemporalStatus;
	is_valid: boolean;
	is_substitution: boolean;
	assigned_by: UserRoleActorSummary | null;
	revoked_at: string | null;
	revocation_reason: string | null;
	revoked_by: UserRoleActorSummary | null;
	updated_at: string | null;
	role_profile: Record<string, unknown> | null;
}
