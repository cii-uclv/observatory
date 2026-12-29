"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
	createUserRoleAssignment,
	deleteUserRoleAssignment,
	getUserOption,
	getUserRoleAssignment,
	listRoleOptions,
	listUserOptions,
	listUserRoleAssignments,
	listUserRolesByUser,
	updateUserRoleAssignment,
} from "../service";
import type {
	UserRoleAssignmentCreate,
	UserRoleAssignmentFilters,
	UserRoleAssignmentUpdate,
} from "../types";

export const USER_ROLE_ASSIGNMENTS_QUERY_KEY = ["user-roles"];

export function useUserRoleAssignments(filters?: UserRoleAssignmentFilters) {
	const queryClient = useQueryClient();

	const query = useQuery({
		queryKey: [...USER_ROLE_ASSIGNMENTS_QUERY_KEY, filters],
		queryFn: () => listUserRoleAssignments(filters),
		staleTime: 60_000,
		placeholderData: keepPreviousData,
	});

	const invalidateAll = () => {
		void queryClient.invalidateQueries({ queryKey: USER_ROLE_ASSIGNMENTS_QUERY_KEY });
	};

	const createMutation = useMutation({
		mutationFn: (data: UserRoleAssignmentCreate) => createUserRoleAssignment(data),
		onSuccess: invalidateAll,
	});

	const updateMutation = useMutation({
		mutationFn: ({ id, data }: { id: number; data: UserRoleAssignmentUpdate }) =>
			updateUserRoleAssignment(id, data),
		onSuccess: invalidateAll,
	});

	const deleteMutation = useMutation({
		mutationFn: ({ id, reason }: { id: number; reason?: string | null }) =>
			deleteUserRoleAssignment(id, reason),
		onSuccess: invalidateAll,
	});

	return {
		assignments: query.data?.results ?? [],
		page: query.data,
		isLoading: query.isLoading,
		isFetching: query.isFetching,
		isError: query.isError,
		error: query.error,
		refetch: () => void query.refetch(),
		createAssignment: createMutation.mutateAsync,
		createAssignmentPending: createMutation.isPending,
		updateAssignment: updateMutation.mutateAsync,
		updateAssignmentPending: updateMutation.isPending,
		deleteAssignment: deleteMutation.mutateAsync,
		deleteAssignmentPending: deleteMutation.isPending,
	};
}

export function useUserRoleAssignment(id: number) {
	return useQuery({
		queryKey: [...USER_ROLE_ASSIGNMENTS_QUERY_KEY, "detail", id],
		queryFn: () => getUserRoleAssignment(id),
		enabled: !!id,
		staleTime: 60_000,
	});
}

export function useUserRolesByUser(
	userId: number | null,
	filters?: Omit<UserRoleAssignmentFilters, "user_id">
) {
	return useQuery({
		queryKey: [...USER_ROLE_ASSIGNMENTS_QUERY_KEY, "user", userId, filters],
		queryFn: () => {
			if (userId === null) {
				throw new Error("Usuario no seleccionado");
			}
			return listUserRolesByUser(userId, filters);
		},
		enabled: userId !== null,
		staleTime: 60_000,
	});
}

export const USER_OPTIONS_QUERY_KEY = ["user-options"];
export const ROLE_OPTIONS_QUERY_KEY = ["role-options"];

export function useUserOptions(search?: string, options?: { enabled?: boolean }) {
	return useQuery({
		queryKey: [...USER_OPTIONS_QUERY_KEY, search ?? ""],
		queryFn: () => listUserOptions(search),
		staleTime: 60_000,
		enabled: options?.enabled ?? true,
	});
}

export function useUserOption(id: number | null) {
	return useQuery({
		queryKey: [...USER_OPTIONS_QUERY_KEY, "detail", id],
		queryFn: () => getUserOption(id ?? 0),
		enabled: id !== null && id > 0,
		staleTime: 60_000,
	});
}

export function useRoleOptions(options?: { search?: string; assignableOnly?: boolean }) {
	return useQuery({
		queryKey: [...ROLE_OPTIONS_QUERY_KEY, options?.search ?? "", options?.assignableOnly ?? false],
		queryFn: () => listRoleOptions(options),
		staleTime: 60_000,
	});
}
