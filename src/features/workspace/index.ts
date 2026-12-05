export { DemoModeBadge } from "./components/DemoModeBadge";
export { EmptyState } from "./components/EmptyState";
export {
	ErrorState,
	type ErrorStateStatus,
	ForbiddenState,
	NotFoundState,
} from "./components/ErrorState";
export { KpiCard } from "./components/KpiCard";
export { PageHeader } from "./components/PageHeader";
export { ResetDemoDataButton } from "./components/ResetDemoDataButton";
export { RoleBadge } from "./components/RoleBadge";
export { RoleDashboard } from "./components/RoleDashboard";
export { TestRoleSelector } from "./components/TestRoleSelector";
export { UnderConstruction } from "./components/UnderConstruction";
export { WidgetCard } from "./components/WidgetCard";
export { WorkspaceShell } from "./components/WorkspaceShell";
export {
	getAllNavigationItems,
	getBreadcrumbLabel,
	getNavigationForRole,
	WORKSPACE_NAV_GROUPS,
} from "./const/navigation";
export {
	DEFAULT_PUBLIC_ROLE,
	getWorkspaceRoleDefinition,
	getWorkspaceRoleLabel,
	HUMAN_ROLES,
	isInternalRole,
	normalizeWorkspaceRole,
	normalizeWorkspaceRoles,
	SELECTABLE_DEMO_ROLES,
	WORKSPACE_ROLES,
} from "./const/roles";
export {
	type EffectivePermissionsResult,
	getPermissionsForRole,
	useEffectivePermissions,
} from "./hooks/useEffectivePermissions";
export { EffectiveRoleProvider, useEffectiveRole } from "./hooks/useEffectiveRole";
export { type MockDashboard, useMockDashboard } from "./hooks/useMockDashboard";
export { useMockSummary } from "./hooks/useMockSummary";
export { useRoleNotifications } from "./hooks/useRoleNotifications";
export {
	EFFECTIVE_ROLE_STORAGE_KEY,
	readStoredEffectiveRole,
	resolveInitialRole,
	writeStoredEffectiveRole,
} from "./lib/effective-role";
export { getRequiredRoles, isRouteAllowed, normalizePathname } from "./lib/route-access";
export { summarizeDatabase } from "./lib/summary";
export type {
	WorkspaceActivityItem,
	WorkspaceNavGroup,
	WorkspaceNavItem,
	WorkspacePendingItem,
	WorkspaceRole,
	WorkspaceRoleDefinition,
	WorkspaceRoleGroup,
	WorkspaceSummary,
} from "./types";
