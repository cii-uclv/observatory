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
	RoleOption,
	RoleProfilesInput,
	TemporalStatus,
	UserOption,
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
export {
	RoleAssignmentFields,
	RoleProfileEditor,
	UserRoleForm,
	UserRoleList,
	UserRolesView,
	UserSearchSelect,
} from "./components";

// Hooks
export {
	ROLE_OPTIONS_QUERY_KEY,
	USER_OPTIONS_QUERY_KEY,
	USER_ROLE_ASSIGNMENTS_QUERY_KEY,
	USER_ROLE_PROFILES_QUERY_KEY,
	useRoleAssignmentDraft,
	useRoleOptions,
	useUserOption,
	useUserOptions,
	useUserRoleAssignment,
	useUserRoleAssignments,
	useUserRoleProfile,
	useUserRoleProfiles,
	useUserRolesByUser,
} from "./hooks";

// Lib
export {
	buildRoleAssignmentPayload,
	createEmptyProfile,
	DEFAULT_CREATE_ASSIGNMENT_REASON,
	isProfileRoleCode,
	PROFILE_ROLE_CODES,
	type RoleAssignmentValues,
	validateRoleAssignment,
} from "./lib/role-assignment";

// Services
export {
	createUserRoleAssignment,
	createUserRoleProfile,
	deleteUserRoleAssignment,
	deleteUserRoleProfile,
	getUserOption,
	getUserRoleAssignment,
	getUserRoleProfile,
	getUserRoleProfiles,
	listRoleOptions,
	listUserOptions,
	listUserRoleAssignments,
	listUserRolesByUser,
	updateUserRoleAssignment,
	updateUserRoleProfile,
} from "./service";
