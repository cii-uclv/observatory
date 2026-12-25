/**
 * User-Role feature barrel export.
 */

export type {
	ProfileAnaS,
	ProfileComC,
	ProfileData,
	ProfileDirE,
	ProfileEspT,
	ProfileGesI,
	ProfileInput,
	ProfileInputAnaS,
	ProfileInputComC,
	ProfileInputDirE,
	ProfileInputEspT,
	ProfileInputGesI,
	ProfileInputInvE,
	ProfileInputPayload,
	ProfileInvE,
	ProfileRoleCode,
	RoleCode,
	RoleProfilesInput,
	TemporalStatus,
	UserRoleActorSummary,
	UserRoleAssignment,
	UserRoleAssignmentCreate,
	UserRoleAssignmentFilters,
	UserRoleAssignmentPage,
	UserRoleAssignmentUpdate,
	UserRoleProfile,
	UserRoleProfileList,
	UserRoleRevokeInput,
	UserRoleRoleSummary,
	UserRoleUserSummary,
} from "./types";

// Components
export { RoleProfileEditor, UserRoleForm, UserRoleList, UserRolesView } from "./components";

// Hooks
export {
	USER_ROLE_ASSIGNMENTS_QUERY_KEY,
	USER_ROLE_PROFILES_QUERY_KEY,
	useUserRoleAssignment,
	useUserRoleAssignments,
	useUserRoleProfile,
	useUserRoleProfiles,
	useUserRolesByUser,
} from "./hooks";

// Services
export {
	createUserRoleAssignment,
	createUserRoleProfile,
	deleteUserRoleAssignment,
	deleteUserRoleProfile,
	getUserRoleAssignment,
	getUserRoleProfile,
	getUserRoleProfiles,
	listUserRoleAssignments,
	listUserRolesByUser,
	updateUserRoleAssignment,
	updateUserRoleProfile,
} from "./service";
