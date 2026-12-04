"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
	useState,
	useSyncExternalStore,
} from "react";

import { normalizeWorkspaceRoles, SELECTABLE_DEMO_ROLES } from "../const/roles";
import {
	readStoredEffectiveRole,
	resolveInitialRole,
	writeStoredEffectiveRole,
} from "../lib/effective-role";
import type { WorkspaceRole } from "../types";

export interface EffectiveRoleContextValue {
	effectiveRole: WorkspaceRole;
	realRoles: WorkspaceRole[];
	availableRoles: WorkspaceRole[];
	isDemo: boolean;
	isReadOnly: boolean;
	canChangeRole: boolean;
	setEffectiveRole: (role: WorkspaceRole) => void;
}

const EffectiveRoleContext = createContext<EffectiveRoleContextValue | null>(null);

const storedRoleListeners = new Set<() => void>();

function subscribeStoredRole(listener: () => void): () => void {
	storedRoleListeners.add(listener);
	return () => {
		storedRoleListeners.delete(listener);
	};
}

function notifyStoredRoleChange(): void {
	for (const listener of storedRoleListeners) {
		listener();
	}
}

function getServerStoredRole(): WorkspaceRole | null {
	return null;
}

export interface EffectiveRoleProviderProps {
	children: ReactNode;
	isDemo: boolean;
	realRoles: readonly string[];
	primaryRole?: string | null;
}

export function EffectiveRoleProvider({
	children,
	isDemo,
	realRoles,
	primaryRole = null,
}: EffectiveRoleProviderProps) {
	const normalizedRealRoles = useMemo(() => normalizeWorkspaceRoles(realRoles), [realRoles]);
	const storedDemoRole = useSyncExternalStore(
		subscribeStoredRole,
		readStoredEffectiveRole,
		getServerStoredRole
	);
	const [sessionRole, setSessionRole] = useState<WorkspaceRole | null>(null);

	const effectiveRole = useMemo<WorkspaceRole>(() => {
		if (isDemo) {
			return resolveInitialRole({
				isDemo: true,
				realRoles,
				primaryRole,
				storedRole: storedDemoRole ?? sessionRole,
			});
		}

		if (sessionRole && normalizedRealRoles.includes(sessionRole)) {
			return sessionRole;
		}

		return resolveInitialRole({
			isDemo: false,
			realRoles,
			primaryRole,
		});
	}, [isDemo, normalizedRealRoles, primaryRole, realRoles, sessionRole, storedDemoRole]);

	const setEffectiveRole = useCallback(
		(role: WorkspaceRole) => {
			setSessionRole(role);
			if (isDemo) {
				writeStoredEffectiveRole(role);
				notifyStoredRoleChange();
			}
		},
		[isDemo]
	);

	const availableRoles = isDemo ? SELECTABLE_DEMO_ROLES : normalizedRealRoles;

	const value = useMemo<EffectiveRoleContextValue>(
		() => ({
			effectiveRole,
			realRoles: normalizedRealRoles,
			availableRoles,
			isDemo,
			isReadOnly: effectiveRole === "SIS-O",
			canChangeRole: isDemo && availableRoles.length > 1,
			setEffectiveRole,
		}),
		[availableRoles, effectiveRole, isDemo, normalizedRealRoles, setEffectiveRole]
	);

	return <EffectiveRoleContext.Provider value={value}>{children}</EffectiveRoleContext.Provider>;
}

export function useEffectiveRole(): EffectiveRoleContextValue {
	const context = useContext(EffectiveRoleContext);
	if (!context) {
		throw new Error("useEffectiveRole must be used within an EffectiveRoleProvider.");
	}

	return context;
}
