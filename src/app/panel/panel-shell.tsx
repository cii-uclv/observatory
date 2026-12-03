"use client";

import { type ReactNode, Suspense, useEffect } from "react";

import { useLogout, useSession } from "@/features/auth";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { EffectiveRoleProvider, WorkspaceShell } from "@/features/workspace";
import { isDemoMode } from "@/lib/env";
import { initializeMockData } from "@/lib/mock";

function displayName(firstName: string, lastName: string, username: string): string {
	const full = [firstName, lastName].filter(Boolean).join(" ").trim();
	return full || username;
}

function initials(firstName: string, lastName: string, username: string): string {
	const value = [firstName, lastName]
		.filter(Boolean)
		.map((part) => part.charAt(0))
		.join("")
		.toUpperCase();

	return value || username.slice(0, 2).toUpperCase();
}

function PanelContent({ children }: { children: ReactNode }) {
	const { session } = useSession();
	const { mutate: logout, isPending: isLoggingOut } = useLogout();

	useEffect(() => {
		void initializeMockData();
	}, []);

	if (!session) {
		return null;
	}

	const name = displayName(session.user.first_name, session.user.last_name, session.user.username);

	return (
		<EffectiveRoleProvider
			isDemo={isDemoMode}
			realRoles={session.roles}
			primaryRole={session.primaryRole}
		>
			<Suspense fallback={null}>
				<WorkspaceShell
					user={{
						name,
						username: session.user.username,
						initials: initials(
							session.user.first_name,
							session.user.last_name,
							session.user.username
						),
					}}
					onLogout={() => logout()}
					isLoggingOut={isLoggingOut}
				>
					{children}
				</WorkspaceShell>
			</Suspense>
		</EffectiveRoleProvider>
	);
}

export function PanelShell({ children }: { children: ReactNode }) {
	return (
		<ProtectedRoute>
			<PanelContent>{children}</PanelContent>
		</ProtectedRoute>
	);
}
