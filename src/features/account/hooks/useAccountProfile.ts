"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { accountRepository } from "../repository/account-repository";
import type { AccountActor, AccountProfile, UpdateProfilePayload } from "../types";

export function accountProfileQueryKey(usuarioId: number) {
	return ["account", "profile", usuarioId] as const;
}

export function useAccountProfile(actor: AccountActor | null) {
	return useQuery<AccountProfile>({
		queryKey: actor ? accountProfileQueryKey(actor.usuario_id) : ["account", "profile", "none"],
		queryFn: () => {
			if (!actor) {
				throw new Error("No hay usuario autenticado.");
			}
			return accountRepository.getProfile(actor);
		},
		enabled: Boolean(actor),
	});
}

export function useUpdateAccountProfile(actor: AccountActor | null) {
	const queryClient = useQueryClient();

	return useMutation<AccountProfile, unknown, UpdateProfilePayload>({
		mutationFn: (payload) => {
			if (!actor) {
				throw new Error("No hay usuario autenticado.");
			}
			return accountRepository.updateProfile(actor, actor.usuario_id, payload);
		},
		onSuccess: (updated) => {
			queryClient.setQueryData(accountProfileQueryKey(updated.usuario_id), updated);
		},
	});
}
