"use client";

import { type ReactNode, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Info, X } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui";

import { useEffectivePermissions } from "../hooks/useEffectivePermissions";
import { isRouteAllowed } from "../lib/route-access";

import { ForbiddenState } from "./ErrorState";
import { WorkspaceSidebar } from "./WorkspaceSidebar";
import { WorkspaceTopbar } from "./WorkspaceTopbar";

interface WorkspaceShellProps {
	children: ReactNode;
	user: { name: string; username: string; initials: string };
	onLogout: () => void;
	isLoggingOut?: boolean;
}

function RoleChangeNotice() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const show = searchParams.get("aviso") === "rol";

	if (!show) {
		return null;
	}

	function dismiss() {
		const params = new URLSearchParams(searchParams.toString());
		params.delete("aviso");
		const query = params.toString();
		router.replace(query ? `${pathname}?${query}` : pathname);
	}

	return (
		<Alert variant="info" className="mb-4" icon={<Info className="size-4" />}>
			<AlertTitle>Cambiaste de rol</AlertTitle>
			<AlertDescription className="flex items-start justify-between gap-3">
				<span>
					La ruta anterior no está disponible para el nuevo rol. Te llevamos al panel, donde verás
					las secciones permitidas.
				</span>
				<button
					type="button"
					onClick={dismiss}
					className="text-muted-foreground hover:text-foreground shrink-0"
					aria-label="Cerrar aviso"
				>
					<X className="size-4" />
				</button>
			</AlertDescription>
		</Alert>
	);
}

export function WorkspaceShell({ children, user, onLogout, isLoggingOut }: WorkspaceShellProps) {
	const [menuOpen, setMenuOpen] = useState(false);
	const pathname = usePathname();
	const { effectiveRole, permissionSet } = useEffectivePermissions();
	const allowed = isRouteAllowed(pathname, effectiveRole, permissionSet);

	return (
		<div className="bg-muted/30 flex min-h-screen">
			<WorkspaceSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

			<div className="flex min-w-0 flex-1 flex-col">
				<WorkspaceTopbar
					user={user}
					onLogout={onLogout}
					isLoggingOut={isLoggingOut}
					onOpenMenu={() => setMenuOpen(true)}
				/>

				<main className="flex-1 p-4 md:p-6">
					<div className="mx-auto w-full max-w-7xl">
						<RoleChangeNotice />
						{allowed ? children : <ForbiddenState />}
					</div>
				</main>
			</div>
		</div>
	);
}
