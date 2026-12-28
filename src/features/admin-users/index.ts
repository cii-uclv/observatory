/**
 * Admin Users Feature
 *
 * Administración de cuentas desde el panel de administración.
 */

export { CreateUserWithRoles } from "./components/CreateUserWithRoles";
export { DeleteUserDialog } from "./components/DeleteUserDialog";
export { UserCard } from "./components/UserCard";
export { UserDetail } from "./components/UserDetail";
export { UserFiltersBar } from "./components/UserFiltersBar";
export { UserForm } from "./components/UserForm";
export { UserRolesPanel } from "./components/UserRolesPanel";
export { UsersManager } from "./components/UsersManager";
export { UserStatusBadge } from "./components/UserStatusBadge";
export { UserTable } from "./components/UserTable";
export {
	ADMIN_USERS_QUERY_KEY,
	adminUserDetailQueryKey,
	adminUserRolesQueryKey,
} from "./const/query-keys";
export {
	useAdminUser,
	useAdminUserRoles,
	useAdminUsers,
	useCreateAdminUser,
	useDeleteAdminUser,
	useUpdateAdminUser,
} from "./hooks/useAdminUsers";
export {
	getAdminUserDisplayName,
	toCreateAdminUserInput,
	toUpdateAdminUserInput,
} from "./lib/helpers";
export {
	type CreateAdminUserFormInput,
	createAdminUserSchema,
	type UpdateAdminUserFormInput,
	updateAdminUserSchema,
} from "./schemas";
export {
	createAdminUser,
	deleteAdminUser,
	getAdminUser,
	listAdminUserRoles,
	listAdminUsers,
	updateAdminUser,
} from "./service/admin-users";
export type {
	AdminUser,
	AdminUserFieldErrors,
	AdminUserFilters,
	AdminUserFormValues,
	AdminUserListFilters,
	AdminUserPage,
	AdminUserRoleFilters,
	AdminUserRolePage,
	AdminUserStatusFilter,
	CreateAdminUserInput,
	UpdateAdminUserInput,
} from "./types";
