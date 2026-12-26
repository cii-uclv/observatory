"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
	ADMIN_USERS_QUERY_KEY,
	adminUserDetailQueryKey,
	adminUserRolesQueryKey,
} from "../const/query-keys";
import {
	createAdminUser,
	deleteAdminUser,
	getAdminUser,
	listAdminUserRoles,
	listAdminUsers,
	updateAdminUser,
} from "../service/admin-users";
import type {
	AdminUserFilters,
	AdminUserRoleFilters,
	CreateAdminUserInput,
	UpdateAdminUserInput,
} from "../types";

export function useAdminUsers(filters?: AdminUserFilters) {
	const query = useQuery({
		queryKey: [...ADMIN_USERS_QUERY_KEY, "list", filters],
		queryFn: () => listAdminUsers(filters),
		staleTime: 60_000,
		placeholderData: keepPreviousData,
	});

	return {
		users: query.data?.results ?? [],
		page: query.data,
		isLoading: query.isLoading,
		isFetching: query.isFetching,
		isError: query.isError,
		error: query.error,
		refetch: () => void query.refetch(),
	};
}

export function useAdminUser(id: number | null) {
	return useQuery({
		queryKey: adminUserDetailQueryKey(id ?? 0),
		queryFn: () => getAdminUser(id ?? 0),
		enabled: id !== null && id > 0,
		staleTime: 60_000,
	});
}

export function useAdminUserRoles(userId: number | null, filters?: AdminUserRoleFilters) {
	return useQuery({
		queryKey: adminUserRolesQueryKey(userId ?? 0, filters as Record<string, unknown> | undefined),
		queryFn: () => listAdminUserRoles(userId ?? 0, filters),
		enabled: userId !== null && userId > 0,
		staleTime: 60_000,
		placeholderData: keepPreviousData,
	});
}

export function useCreateAdminUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateAdminUserInput) => createAdminUser(data),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
		},
	});
}

export function useUpdateAdminUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: number; data: UpdateAdminUserInput }) =>
			updateAdminUser(id, data),
		onSuccess: (_, variables) => {
			void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
			void queryClient.invalidateQueries({
				queryKey: adminUserDetailQueryKey(variables.id),
			});
			void queryClient.invalidateQueries({
				queryKey: [...ADMIN_USERS_QUERY_KEY, "roles", variables.id],
			});
		},
	});
}

export function useDeleteAdminUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: number) => deleteAdminUser(id),
		onSuccess: (_, id) => {
			void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
			void queryClient.removeQueries({ queryKey: adminUserDetailQueryKey(id) });
		},
	});
}
