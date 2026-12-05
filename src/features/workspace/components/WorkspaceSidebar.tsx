"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ShieldAlert, X } from "lucide-react";

import Logo from "@/components/layouts/Logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui";
import { cn } from "@/lib/utils";

import { getNavigationForRole } from "../const/navigation";
import { getPermissionsForRole, useEffectivePermissions } from "../hooks/useEffectivePermissions";
import { useEffectiveRole } from "../hooks/useEffectiveRole";
import { isRouteAllowed } from "../lib/route-access";
import type { WorkspaceNavItem, WorkspaceRole } from "../types";

import { DemoModeBadge } from "./DemoModeBadge";
import { NavIcon } from "./NavIcon";
import { ResetDemoDataButton } from "./ResetDemoDataButton";
import { TestRoleSelector } from "./TestRoleSelector";

interface WorkspaceSidebarProps {
	open: boolean;
	onClose: () => void;
}

function isItemActive(item: WorkspaceNavItem, pathname: string, search: string): boolean {
	const [hrefPath, hrefQuery] = item.href.split("?");
	const pathMatches =
		hrefPath === "/panel"
			? pathname === "/panel"
			: pathname === hrefPath || pathname.startsWith(`${hrefPath}/`);

	if (!pathMatches) {
		return false;
	}

	if (hrefQuery?.includes("tipo=ranking")) {
		return search.includes("tipo=ranking");
	}

	if (hrefPath === "/panel/tendencias") {
		return !search.includes("tipo=ranking");
	}

	return true;
}

export function WorkspaceSidebar({ open, onClose }: WorkspaceSidebarProps) {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const search = searchParams.toString();
	const router = useRouter();
	const { effectiveRole, isDemo, isReadOnly, setEffectiveRole } = useEffectiveRole();
	const { permissionSet } = useEffectivePermissions();

	const groups = getNavigationForRole(effectiveRole, permissionSet);

	function handleRoleChange(next: WorkspaceRole) {
		const allowed = isRouteAllowed(pathname, next, getPermissionsForRole(next));
		setEffectiveRole(next);
		onClose();
		if (!allowed) {
			router.replace("/panel?aviso=rol");
		}
	}

	return (
		<>
			{open && (
				<div
					className="fixed inset-0 z-40 bg-black/40 lg:hidden"
					onClick={onClose}
					aria-hidden="true"
				/>
			)}

			<aside
				className={cn(
					"bg-card fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r transition-transform duration-200 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:w-64 lg:max-w-none lg:translate-x-0",
					open ? "translate-x-0" : "-translate-x-full"
				)}
				aria-label="Navegación del panel"
			>
				<div className="flex h-16 items-center justify-between border-b px-4">
					<Logo />
					<button
						type="button"
						onClick={onClose}
						className="hover:bg-accent focus-visible:ring-ring rounded-md p-2 focus-visible:ring-2 focus-visible:outline-none lg:hidden"
						aria-label="Cerrar menú de navegación"
					>
						<X className="size-5" />
					</button>
				</div>

				<nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Secciones del panel">
					{groups.map((group) => (
						<div key={group.id} className="mb-4">
							<p className="text-muted-foreground px-2 pb-1 text-[0.65rem] font-semibold tracking-wider uppercase">
								{group.label}
							</p>
							<ul className="space-y-0.5">
								{group.items.map((item) => {
									const active = isItemActive(item, pathname, search);
									return (
										<li key={item.id}>
											<Link
												href={item.href}
												onClick={onClose}
												aria-current={active ? "page" : undefined}
												className={cn(
													"focus-visible:ring-ring flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
													active
														? "bg-primary text-primary-foreground"
														: "text-foreground hover:bg-accent hover:text-accent-foreground"
												)}
											>
												<NavIcon name={item.icon} className="size-4 shrink-0" />
												<span className="truncate">{item.label}</span>
											</Link>
										</li>
									);
								})}
							</ul>
						</div>
					))}
				</nav>

				<div className="border-t p-3">
					{isReadOnly && (
						<Alert variant="warning" className="mb-3 p-2" icon={<ShieldAlert className="size-4" />}>
							<AlertTitle className="text-xs">Solo lectura</AlertTitle>
							<AlertDescription className="text-xs">
								El rol del sistema no ejecuta acciones.
							</AlertDescription>
						</Alert>
					)}

					{isDemo ? (
						<div className="space-y-2">
							<div className="flex items-center justify-between px-1">
								<span className="text-muted-foreground text-xs font-semibold">Modo prueba</span>
							</div>
							<TestRoleSelector role={effectiveRole} onChange={handleRoleChange} />
							<DemoModeBadge role={effectiveRole} />
							<ResetDemoDataButton />
						</div>
					) : (
						<p className="text-muted-foreground px-1 text-xs">
							El selector de rol de prueba solo está disponible en modo demostración.
						</p>
					)}
				</div>
			</aside>
		</>
	);
}
