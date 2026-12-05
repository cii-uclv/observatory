export { AdminSubnav } from "./components/AdminSubnav";
export { PermissionFormDialog } from "./components/PermissionFormDialog";
export { PermissionMatrix } from "./components/PermissionMatrix";
export { PermissionsCatalogView } from "./components/PermissionsCatalogView";
export { ReadOnlyNotice } from "./components/ReadOnlyNotice";
export { RoleAssignmentsPanel } from "./components/RoleAssignmentsPanel";
export { RoleDataTab } from "./components/RoleDataTab";
export { type RoleDetailTab, RoleDetailView } from "./components/RoleDetailView";
export { RoleFormDialog } from "./components/RoleFormDialog";
export { RolesCatalogView } from "./components/RolesCatalogView";
export {
	getRolePermissionCodes,
	type RolePermissionsResult,
	useRolePermissions,
} from "./hooks/useRolePermissions";
export {
	rolesAdminQueryKeys,
	useAssignableUsers,
	useAssignRole,
	useCreatePermission,
	useCreateRole,
	usePermissionsCatalog,
	useRevokeRole,
	useRoleDetail,
	useRolesList,
	useToggleRoleActive,
	useUpdateRole,
	useUpdateRolePermissions,
} from "./hooks/useRolesAdmin";
export { MockRolesAdminRepository, rolesAdminRepository } from "./repository/roles-repository";
export {
	type AssignRoleFormValues,
	assignRoleSchema,
	type CreatePermissionFormValues,
	createPermissionSchema,
	type CreateRoleFormValues,
	createRoleSchema,
	PERMISSION_CODE_REGEX,
	type RevokeRoleFormValues,
	revokeRoleSchema,
	ROLE_CODE_REGEX,
	type UpdateRoleFormValues,
	updateRoleSchema,
} from "./schemas/roles-admin";
export type {
	AssignRolePayload,
	CreatePermissionPayload,
	CreateRolePayload,
	PermissionFilters,
	PermissionListItem,
	RevokeRolePayload,
	RoleDetail,
	RoleFilters,
	RoleListItem,
	RolesAdminActor,
	RolesAdminRepository,
	UpdateRolePayload,
	UsuarioRolDetalle,
} from "./types";
