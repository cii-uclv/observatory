/**
 * Users Feature
 *
 * Public API exports for users feature.
 */

// Components
export { UserCard } from "./components/UserCard";
export { UserForm } from "./components/UserForm";
export { UserList } from "./components/UserList";

// Hooks
export {
	useCreateUser,
	useDeleteUser,
	useUpdateUser,
	useUpdateUserPassword,
	useUser,
	useUserRoles,
	useUsers,
} from "./hooks/useUsers";

// Types
export type {
	BackendUser,
	BackendUserPage,
	CreateUserDto,
	UpdateUserDto,
	UpdateUserPasswordDto,
	User,
	UserFilters,
	UserRoleAssignmentPage,
	UserRolesByUserFilters,
} from "./types";

// Schemas
export {
	type CreateUserInput,
	createUserSchema,
	type UpdateUserInput,
	type UpdateUserPasswordInput,
	updateUserPasswordSchema,
	updateUserSchema,
	type UserFiltersInput,
	userFiltersSchema,
} from "./schemas";

// Services
export { userService } from "./lib/userService";

// Utils
export { applyUserFilters, getUserDisplayName, isUserActive, sortUsers } from "./lib/userUtils";
