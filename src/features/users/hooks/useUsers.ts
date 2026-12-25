"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userService } from "../lib/userService";
import type {
	CreateUserDto,
	UpdateUserDto,
	UpdateUserPasswordDto,
	UserFilters,
	UserRolesByUserFilters,
} from "../types";

export function useUsers(filters?: UserFilters) {
	const query = useQuery({
		queryKey: ["users", filters],
		queryFn: () => userService.getUsersPaginated(filters),
		staleTime: 5 * 60 * 1000,
	});

	return {
		users: query.data?.users ?? [],
		page: query.data?.page,
		isLoading: query.isLoading,
		error: query.error,
		refetch: query.refetch,
	};
}

export function useUser(id: string) {
	return useQuery({
		queryKey: ["user", id],
		queryFn: () => userService.getUserById(id),
		enabled: !!id,
		staleTime: 5 * 60 * 1000,
	});
}

export function useUserRoles(id: string, filters?: UserRolesByUserFilters) {
	return useQuery({
		queryKey: ["user", id, "roles", filters],
		queryFn: () => userService.getUserRoles(id, filters),
		enabled: !!id,
		staleTime: 60_000,
	});
}

export function useCreateUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (dto: CreateUserDto) => userService.createUser(dto),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["users"] });
		},
	});
}

export function useUpdateUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, dto }: { id: string; dto: UpdateUserDto }) =>
			userService.updateUser(id, dto),
		onSuccess: (_, variables) => {
			void queryClient.invalidateQueries({ queryKey: ["users"] });
			void queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
		},
	});
}

export function useUpdateUserPassword() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, dto }: { id: string; dto: UpdateUserPasswordDto }) =>
			userService.updateUserPassword(id, dto),
		onSuccess: (_, variables) => {
			void queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
		},
	});
}

export function useDeleteUser() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => userService.deleteUser(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["users"] });
		},
	});
}
