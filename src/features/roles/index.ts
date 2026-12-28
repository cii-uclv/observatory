/**
 * Roles Feature
 *
 * Public API for institutional role information and real backend roles/perms.
 */

// Components
export {
	AccessNote,
	CapabilityMatrix,
	PermisosManager,
	RoleCard,
	RolePermissionsDialog,
	RoleSection,
	RolesHero,
	RolesIndex,
	RolesManager,
	WorkflowSection,
} from "./components";
export { getRolesByCategory, ROLE_CATEGORIES, SYSTEM_ROLES } from "./const/system-roles";

// Hooks
export {
	PERMISOS_QUERY_KEY,
	ROLES_QUERY_KEY,
	usePermiso,
	usePermisos,
	useRole,
	useRolePermissions,
	useRoles,
} from "./hooks";

// Services
export {
	assignRolePermissions,
	createPermiso,
	createRole,
	deletePermiso,
	deleteRole,
	getPermiso,
	getRole,
	listPermisos,
	listRolePermissions,
	listRoles,
	revokeRolePermissions,
	syncRolePermissions,
	updatePermiso,
	updateRole,
} from "./service";

// Types
export type {
	BackendPaginated,
	BackendPermiso,
	BackendPermisoCreate,
	BackendPermisoFilters,
	BackendPermisoUpdate,
	BackendPermissionsInput,
	BackendRole,
	BackendRoleCreate,
	BackendRoleFilters,
	BackendRoleListItem,
	BackendRoleUpdate,
	CapabilityLevel,
	CapabilityRow,
	RoleAccessLevel,
	RoleCategory,
	RoleCategoryId,
	SystemRole,
} from "./types";
