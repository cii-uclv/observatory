"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import {
	getInvEDismissedKey,
	getInvEFirstSeenKey,
	getInvERequestedKey,
	INV_E_ROLE,
	INV_E_WINDOW_MS,
	USR_P_ROLE,
} from "../const/inv-e";
import type { AuthSession } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export type InvEInvitationStatus = "loading" | "hidden" | "prominent" | "compact" | "pending";

interface InvEInvitationState {
	status: InvEInvitationStatus;
	daysRemaining: number;
	requestedAt: number | null;
}

interface UserInvitationOverrides {
	requestedAt?: number;
}

const INITIAL_STATE: InvEInvitationState = {
	status: "loading",
	daysRemaining: 0,
	requestedAt: null,
};

const HIDDEN_STATE: InvEInvitationState = {
	status: "hidden",
	daysRemaining: 0,
	requestedAt: null,
};

function subscribeToNothing(): () => void {
	return () => undefined;
}

function getIsClientSnapshot(): boolean {
	return true;
}

function getIsServerSnapshot(): boolean {
	return false;
}

function subscribeToMinute(callback: () => void): () => void {
	const id = window.setInterval(callback, MINUTE_MS);

	return () => window.clearInterval(id);
}

function getMinuteSnapshot(): number {
	return Math.floor(Date.now() / MINUTE_MS);
}

function getServerMinuteSnapshot(): number {
	return 0;
}

function readTimestamp(key: string): number | null {
	if (typeof window === "undefined") {
		return null;
	}

	try {
		const raw = window.localStorage.getItem(key);

		if (!raw) {
			return null;
		}

		const parsed = Number(raw);

		return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
	} catch {
		return null;
	}
}

function writeTimestamp(key: string, value: number): void {
	if (typeof window === "undefined") {
		return;
	}

	try {
		window.localStorage.setItem(key, String(value));
	} catch {
		return;
	}
}

function getSessionJoinedAt(session: AuthSession): number | null {
	const user = session.user as AuthSession["user"] & {
		date_joined?: string;
		created_at?: string;
	};
	const raw = user.date_joined ?? user.created_at;

	if (!raw) {
		return null;
	}

	const parsed = Date.parse(raw);

	return Number.isFinite(parsed) ? parsed : null;
}

function isEligibleForInvitation(session: AuthSession): boolean {
	const hasInternalRole = session.roles.some((role) => role !== USR_P_ROLE && role !== INV_E_ROLE);

	return (
		!session.roles.includes(INV_E_ROLE) &&
		!hasInternalRole &&
		(session.roles.length === 0 || session.roles.includes(USR_P_ROLE))
	);
}

interface UseInvEInvitationOptions {
	session: AuthSession | null;
}

export function useInvEInvitation({ session }: UseInvEInvitationOptions) {
	const [overridesByUser, setOverridesByUser] = useState<Record<number, UserInvitationOverrides>>(
		{}
	);
	const isClient = useSyncExternalStore(
		subscribeToNothing,
		getIsClientSnapshot,
		getIsServerSnapshot
	);
	const nowMinute = useSyncExternalStore(
		subscribeToMinute,
		getMinuteSnapshot,
		getServerMinuteSnapshot
	);
	const now = nowMinute * MINUTE_MS;

	const isEligible = useMemo(() => (session ? isEligibleForInvitation(session) : false), [session]);

	const joinedAt = useMemo(() => (session ? getSessionJoinedAt(session) : null), [session]);

	const firstSeenKey = session ? getInvEFirstSeenKey(session.user.user_id) : null;
	const firstSeen = joinedAt ?? (firstSeenKey ? readTimestamp(firstSeenKey) : null);
	const userOverrides = session ? overridesByUser[session.user.user_id] : undefined;

	useEffect(() => {
		if (!isClient || !session || !isEligible || firstSeen !== null) {
			return;
		}

		writeTimestamp(getInvEFirstSeenKey(session.user.user_id), now);
	}, [isClient, session, isEligible, firstSeen, now]);

	const state = useMemo<InvEInvitationState>(() => {
		if (!isClient) {
			return INITIAL_STATE;
		}

		if (!session || !isEligible) {
			return HIDDEN_STATE;
		}

		const userId = session.user.user_id;
		const requestedAt = userOverrides?.requestedAt ?? readTimestamp(getInvERequestedKey(userId));

		if (requestedAt) {
			return { status: "pending", daysRemaining: 0, requestedAt };
		}

		const sessionFirstSeen = joinedAt ?? readTimestamp(getInvEFirstSeenKey(userId)) ?? now;
		const elapsed = now - sessionFirstSeen;
		const daysRemaining = Math.max(0, Math.ceil((INV_E_WINDOW_MS - elapsed) / DAY_MS));
		const withinWindow = elapsed < INV_E_WINDOW_MS;
		const dismissedAt = readTimestamp(getInvEDismissedKey(userId));

		if (withinWindow && !dismissedAt) {
			return { status: "prominent", daysRemaining, requestedAt: null };
		}

		return { status: "compact", daysRemaining: 0, requestedAt: null };
	}, [isClient, session, isEligible, joinedAt, now, userOverrides]);

	const markRequested = useCallback(() => {
		if (!session) {
			return;
		}

		const userId = session.user.user_id;
		const requestedAt = Date.now();

		writeTimestamp(getInvERequestedKey(userId), requestedAt);
		setOverridesByUser((current) => ({
			...current,
			[userId]: { ...current[userId], requestedAt },
		}));
	}, [session]);

	return {
		...state,
		markRequested,
	};
}
