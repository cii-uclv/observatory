"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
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
} from "../service";
import type {
	BackendPaginated,
	BackendPermiso,
	BackendPermisoCreate,
	BackendPermisoFilters,
	BackendPermisoUpdate,
	BackendRole,
	BackendRoleCreate,
	BackendRoleFilters,
	BackendRoleUpdate,
} from "../types";

export const ROLES_QUERY_KEY = ["roles"];
export const PERMISOS_QUERY_KEY = ["permisos"];

export function useRoles(filters?: BackendRoleFilters) {
	const queryClient = useQueryClient();

	const query = useQuery({
		queryKey: [...ROLES_QUERY_KEY, filters],
		queryFn: () => listRoles(filters),
		staleTime: 60_000,
	});

	const createMutation = useMutation({
		mutationFn: (data: BackendRoleCreate) => createRole(data),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
		},
	});

	const updateMutation = useMutation({
		mutationFn: ({ id, data }: { id: number; data: BackendRoleUpdate }) => updateRole(id, data),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
		},
	});

	const deleteMutation = useMutation({
		mutationFn: (id: number) => deleteRole(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
		},
	});

	return {
		roles: query.data?.results ?? [],
		page: query.data,
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		createRole: createMutation.mutateAsync,
		createRolePending: createMutation.isPending,
		updateRole: updateMutation.mutateAsync,
		updateRolePending: updateMutation.isPending,
		deleteRole: deleteMutation.mutateAsync,
		deleteRolePending: deleteMutation.isPending,
	};
}

export function useRole(id: number) {
	return useQuery({
		queryKey: [...ROLES_QUERY_KEY, "detail", id],
		queryFn: () => getRole(id),
		enabled: !!id,
		staleTime: 60_000,
	});
}

export function useRolePermissions(id: number) {
	const queryClient = useQueryClient();
	const queryKey = [...ROLES_QUERY_KEY, "permissions", id];

	const query = useQuery({
		queryKey,
		queryFn: () => listRolePermissions(id),
		enabled: !!id,
		staleTime: 60_000,
	});

	const invalidate = () => {
		void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
		void queryClient.invalidateQueries({ queryKey });
	};

	const assignMutation = useMutation({
		mutationFn: (permissionIds: number[]) => assignRolePermissions(id, permissionIds),
		onSuccess: invalidate,
	});

	const revokeMutation = useMutation({
		mutationFn: (permissionIds: number[]) => revokeRolePermissions(id, permissionIds),
		onSuccess: invalidate,
	});

	const syncMutation = useMutation({
		mutationFn: (permissionIds: number[]) => syncRolePermissions(id, permissionIds),
		onSuccess: invalidate,
	});

	return {
		permissions: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		assignPermissions: assignMutation.mutateAsync,
		assignPending: assignMutation.isPending,
		revokePermissions: revokeMutation.mutateAsync,
		revokePending: revokeMutation.isPending,
		syncPermissions: syncMutation.mutateAsync,
		syncPending: syncMutation.isPending,
	};
}

export function usePermisos(filters?: BackendPermisoFilters) {
	const queryClient = useQueryClient();

	const query = useQuery({
		queryKey: [...PERMISOS_QUERY_KEY, filters],
		queryFn: () => listPermisos(filters),
		staleTime: 60_000,
	});

	const createMutation = useMutation({
		mutationFn: (data: BackendPermisoCreate) => createPermiso(data),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: PERMISOS_QUERY_KEY });
		},
	});

	const updateMutation = useMutation({
		mutationFn: ({ id, data }: { id: number; data: BackendPermisoUpdate }) =>
			updatePermiso(id, data),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: PERMISOS_QUERY_KEY });
		},
	});

	const deleteMutation = useMutation({
		mutationFn: (id: number) => deletePermiso(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: PERMISOS_QUERY_KEY });
			void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
		},
	});

	return {
		permisos: query.data?.results ?? [],
		page: query.data,
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		createPermiso: createMutation.mutateAsync,
		createPermisoPending: createMutation.isPending,
		updatePermiso: updateMutation.mutateAsync,
		updatePermisoPending: updateMutation.isPending,
		deletePermiso: deleteMutation.mutateAsync,
		deletePermisoPending: deleteMutation.isPending,
	};
}

export function usePermiso(id: number) {
	return useQuery({
		queryKey: [...PERMISOS_QUERY_KEY, "detail", id],
		queryFn: () => getPermiso(id),
		enabled: !!id,
		staleTime: 60_000,
	});
}

export type {
	BackendPaginated,
	BackendPermiso,
	BackendPermisoCreate,
	BackendPermisoFilters,
	BackendPermisoUpdate,
	BackendRole,
	BackendRoleCreate,
	BackendRoleFilters,
	BackendRoleUpdate,
};
