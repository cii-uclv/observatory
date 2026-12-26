"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";

import { normalizeWorkspaceRoles } from "../const/roles";
import { resolveInitialRole } from "../lib/effective-role";
import type { WorkspaceRole } from "../types";

export interface EffectiveRoleContextValue {
	effectiveRole: WorkspaceRole;
	realRoles: WorkspaceRole[];
	availableRoles: WorkspaceRole[];
	canChangeRole: boolean;
	setEffectiveRole: (role: WorkspaceRole) => void;
}

const EffectiveRoleContext = createContext<EffectiveRoleContextValue | null>(null);

export interface EffectiveRoleProviderProps {
	children: ReactNode;
	realRoles: readonly string[];
	primaryRole?: string | null;
}

export function EffectiveRoleProvider({
	children,
	realRoles,
	primaryRole = null,
}: EffectiveRoleProviderProps) {
	const normalizedRealRoles = useMemo(() => normalizeWorkspaceRoles(realRoles), [realRoles]);
	const [sessionRole, setSessionRole] = useState<WorkspaceRole | null>(null);

	const effectiveRole = useMemo<WorkspaceRole>(() => {
		if (sessionRole && normalizedRealRoles.includes(sessionRole)) {
			return sessionRole;
		}
		return resolveInitialRole({ realRoles, primaryRole });
	}, [normalizedRealRoles, primaryRole, realRoles, sessionRole]);

	const setEffectiveRole = useCallback(
		(role: WorkspaceRole) => {
			if (normalizedRealRoles.includes(role)) {
				setSessionRole(role);
			}
		},
		[normalizedRealRoles]
	);

	const availableRoles = normalizedRealRoles;

	const value = useMemo<EffectiveRoleContextValue>(
		() => ({
			effectiveRole,
			realRoles: normalizedRealRoles,
			availableRoles,
			canChangeRole: availableRoles.length > 1,
			setEffectiveRole,
		}),
		[availableRoles, effectiveRole, normalizedRealRoles, setEffectiveRole]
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
