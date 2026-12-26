"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { ChevronDown, LogOut, Menu, UserRound } from "lucide-react";

import { ThemeToggle } from "@/components/layouts/ThemeToggle";
import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	Select,
} from "@/components/ui";
import { buildProfilePath } from "@/lib/auth/redirect";
import { cn } from "@/lib/utils";

import { getBreadcrumbLabel } from "../const/navigation";
import { getWorkspaceRoleLabel } from "../const/roles";
import { useEffectiveRole } from "../hooks/useEffectiveRole";
import { isRouteAllowed } from "../lib/route-access";
import type { WorkspaceRole } from "../types";

interface WorkspaceUser {
	name: string;
	username: string;
	initials: string;
}

interface WorkspaceTopbarProps {
	user: WorkspaceUser;
	onLogout: () => void;
	isLoggingOut?: boolean;
	onOpenMenu: () => void;
}

export function WorkspaceTopbar({
	user,
	onLogout,
	isLoggingOut,
	onOpenMenu,
}: WorkspaceTopbarProps) {
	const pathname = usePathname();
	const router = useRouter();
	const { effectiveRole, availableRoles, canChangeRole, setEffectiveRole } = useEffectiveRole();
	const breadcrumb = getBreadcrumbLabel(pathname);

	function handleRoleChange(next: WorkspaceRole) {
		const allowed = isRouteAllowed(pathname, next);
		setEffectiveRole(next);
		if (!allowed) {
			router.replace("/panel?aviso=rol");
		}
	}

	return (
		<header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-30 border-b backdrop-blur">
			<div className="flex h-16 items-center gap-3 px-4">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="lg:hidden"
					onClick={onOpenMenu}
					aria-label="Abrir menú de navegación"
				>
					<Menu className="size-5" />
				</Button>

				<nav aria-label="Migas de pan" className="min-w-0 flex-1">
					<ol className="text-muted-foreground flex items-center gap-1.5 truncate text-sm">
						<li>
							<Link href="/panel" className="hover:text-foreground">
								Panel
							</Link>
						</li>
						<li aria-hidden="true">›</li>
						<li className="text-foreground truncate font-medium" aria-current="page">
							{breadcrumb}
						</li>
					</ol>
				</nav>

				{canChangeRole && (
					<Select
						className="hidden w-40 sm:block"
						aria-label="Rol activo"
						value={effectiveRole}
						onChange={(event) => handleRoleChange(event.target.value as WorkspaceRole)}
					>
						{availableRoles.map((role) => (
							<option key={role} value={role}>
								{getWorkspaceRoleLabel(role)}
							</option>
						))}
					</Select>
				)}

				<ThemeToggle />

				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<button
							type="button"
							className="focus-visible:ring-ring flex items-center gap-2 rounded-full p-0.5 pr-2 transition focus-visible:ring-2 focus-visible:outline-none"
							aria-label={`Menú de cuenta de ${user.name}`}
						>
							<span
								className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-full text-xs font-bold"
								aria-hidden="true"
							>
								{user.initials}
							</span>
							<span className="hidden max-w-32 truncate text-sm font-semibold sm:block">
								{user.name}
							</span>
							<ChevronDown className="size-4 opacity-70" aria-hidden="true" />
						</button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-60">
						<DropdownMenuLabel className="flex flex-col gap-1 px-2 py-2">
							<span className="text-sm font-semibold">{user.name}</span>
							<span className="text-muted-foreground text-xs font-normal">@{user.username}</span>
							<span className="text-muted-foreground text-xs font-normal">
								{getWorkspaceRoleLabel(effectiveRole)} · {effectiveRole}
							</span>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuItem asChild>
							<Link href={buildProfilePath(user.username)}>
								<UserRound className="mr-2 size-4" aria-hidden="true" />
								Mi perfil
							</Link>
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem
							className={cn("text-destructive focus:text-destructive")}
							disabled={isLoggingOut}
							onSelect={onLogout}
						>
							<LogOut className="mr-2 size-4" aria-hidden="true" />
							{isLoggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</header>
	);
}
