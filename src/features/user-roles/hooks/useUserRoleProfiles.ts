"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
	createUserRoleProfile,
	deleteUserRoleProfile,
	getUserRoleProfile,
	getUserRoleProfiles,
	updateUserRoleProfile,
} from "../service";
import type { ProfileInputPayload, ProfileRoleCode } from "../types";

export const USER_ROLE_PROFILES_QUERY_KEY = ["user-role-profiles"];

function requireUserId(userId: number | null): number {
	if (userId === null) {
		throw new Error("Usuario no seleccionado");
	}
	return userId;
}

export function useUserRoleProfiles(userId: number | null) {
	const queryClient = useQueryClient();

	const query = useQuery({
		queryKey: [...USER_ROLE_PROFILES_QUERY_KEY, userId],
		queryFn: () => getUserRoleProfiles(requireUserId(userId)),
		enabled: userId !== null,
		staleTime: 60_000,
	});

	const invalidate = () => {
		void queryClient.invalidateQueries({
			queryKey: [...USER_ROLE_PROFILES_QUERY_KEY, userId],
		});
	};

	const createMutation = useMutation({
		mutationFn: ({ roleCode, input }: { roleCode: ProfileRoleCode; input: ProfileInputPayload }) =>
			createUserRoleProfile(requireUserId(userId), roleCode, input),
		onSuccess: invalidate,
	});

	const updateMutation = useMutation({
		mutationFn: ({ roleCode, input }: { roleCode: ProfileRoleCode; input: ProfileInputPayload }) =>
			updateUserRoleProfile(requireUserId(userId), roleCode, input),
		onSuccess: invalidate,
	});

	const deleteMutation = useMutation({
		mutationFn: (roleCode: ProfileRoleCode) =>
			deleteUserRoleProfile(requireUserId(userId), roleCode),
		onSuccess: invalidate,
	});

	return {
		profiles: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		refetch: () => void query.refetch(),
		createProfile: createMutation.mutateAsync,
		createProfilePending: createMutation.isPending,
		updateProfile: updateMutation.mutateAsync,
		updateProfilePending: updateMutation.isPending,
		deleteProfile: deleteMutation.mutateAsync,
		deleteProfilePending: deleteMutation.isPending,
	};
}

export function useUserRoleProfile(userId: number | null, roleCode: ProfileRoleCode | null) {
	return useQuery({
		queryKey: [...USER_ROLE_PROFILES_QUERY_KEY, userId, "detail", roleCode],
		queryFn: () => {
			const id = requireUserId(userId);
			if (roleCode === null) {
				throw new Error("Rol no seleccionado");
			}
			return getUserRoleProfile(id, roleCode);
		},
		enabled: userId !== null && roleCode !== null,
		staleTime: 60_000,
	});
}
