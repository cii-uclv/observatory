"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { accountRepository } from "../repository/account-repository";
import type {
	AccountActor,
	NotificationPreferences,
	UpdateNotificationPreferencesPayload,
} from "../types";

export function notificationPreferencesQueryKey(usuarioId: number) {
	return ["account", "notification-preferences", usuarioId] as const;
}

export function useNotificationPreferences(actor: AccountActor | null) {
	return useQuery<NotificationPreferences>({
		queryKey: actor
			? notificationPreferencesQueryKey(actor.usuario_id)
			: ["account", "notification-preferences", "none"],
		queryFn: () => {
			if (!actor) {
				throw new Error("No hay usuario autenticado.");
			}
			return accountRepository.getNotificationPreferences(actor);
		},
		enabled: Boolean(actor),
	});
}

export function useUpdateNotificationPreferences(actor: AccountActor | null) {
	const queryClient = useQueryClient();

	return useMutation<NotificationPreferences, unknown, UpdateNotificationPreferencesPayload>({
		mutationFn: (payload) => {
			if (!actor) {
				throw new Error("No hay usuario autenticado.");
			}
			return accountRepository.updateNotificationPreferences(actor, payload);
		},
		onSuccess: (updated) => {
			if (actor) {
				queryClient.setQueryData(notificationPreferencesQueryKey(actor.usuario_id), updated);
			}
		},
	});
}
