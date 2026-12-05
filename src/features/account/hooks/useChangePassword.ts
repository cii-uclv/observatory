"use client";

import { useMutation } from "@tanstack/react-query";

import { accountRepository } from "../repository/account-repository";
import type { AccountActor, ChangePasswordPayload, ChangePasswordResult } from "../types";

export function useChangePassword(actor: AccountActor | null) {
	return useMutation<ChangePasswordResult, unknown, ChangePasswordPayload>({
		mutationFn: (payload) => {
			if (!actor) {
				throw new Error("No hay usuario autenticado.");
			}
			return accountRepository.changePassword(actor, payload);
		},
	});
}
