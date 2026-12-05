export { INV_E_REQUESTS_DEMO } from "@/lib/env";

export const INV_E_ROLE = "INV-E";
export const USR_P_ROLE = "USR-P";
export const INV_E_WINDOW_DAYS = 7;
export const INV_E_WINDOW_MS = INV_E_WINDOW_DAYS * 24 * 60 * 60 * 1000;
export const INV_E_STORAGE_PREFIX = "ocem:inv-e-invitation";

export function getInvEFirstSeenKey(userId: number): string {
	return `${INV_E_STORAGE_PREFIX}:first-seen:${userId}`;
}

export function getInvEDismissedKey(userId: number): string {
	return `${INV_E_STORAGE_PREFIX}:dismissed:${userId}`;
}

export function getInvERequestedKey(userId: number): string {
	return `${INV_E_STORAGE_PREFIX}:requested:${userId}`;
}
