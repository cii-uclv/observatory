"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Bell, ChevronDown, LogOut, Menu, UserRound } from "lucide-react";

import {
	Badge,
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	Popover,
	PopoverContent,
	PopoverTrigger,
	Select,
} from "@/components/ui";
import { cn } from "@/lib/utils";

import { getBreadcrumbLabel } from "../const/navigation";
import { getWorkspaceRoleLabel } from "../const/roles";
import { useEffectiveRole } from "../hooks/useEffectiveRole";
import { useRoleNotifications } from "../hooks/useRoleNotifications";

import { DemoModeBadge } from "./DemoModeBadge";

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

function formatNotificationDate(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return new Intl.DateTimeFormat("es-CU", {
		day: "2-digit",
		month: "short",
		hour: "2-digit",
		minute: "2-digit",
	}).format(date);
}

export function WorkspaceTopbar({
	user,
	onLogout,
	isLoggingOut,
	onOpenMenu,
}: WorkspaceTopbarProps) {
	const pathname = usePathname();
	const { effectiveRole, availableRoles, isDemo, setEffectiveRole } = useEffectiveRole();
	const notifications = useRoleNotifications(effectiveRole);
	const breadcrumb = getBreadcrumbLabel(pathname);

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

				{isDemo && (
					<div className="hidden md:block">
						<DemoModeBadge role={effectiveRole} />
					</div>
				)}

				{!isDemo && availableRoles.length > 1 && (
					<Select
						// size="sm"
						className="hidden w-40 sm:block"
						aria-label="Rol activo"
						value={effectiveRole}
						onChange={(event) => setEffectiveRole(event.target.value as typeof effectiveRole)}
					>
						{availableRoles.map((role) => (
							<option key={role} value={role}>
								{getWorkspaceRoleLabel(role)}
							</option>
						))}
					</Select>
				)}

				<Popover>
					<PopoverTrigger asChild>
						<button
							type="button"
							className="hover:bg-accent focus-visible:ring-ring relative rounded-md p-2 transition focus-visible:ring-2 focus-visible:outline-none"
							aria-label={`Notificaciones${notifications.unread > 0 ? `, ${notifications.unread} sin leer` : ""}`}
						>
							<Bell className="size-5" aria-hidden="true" />
							{notifications.unread > 0 && (
								<Badge
									variant="destructive"
									size="xs"
									className="absolute -top-0.5 -right-0.5 min-w-4 justify-center px-1"
								>
									{notifications.unread > 9 ? "9+" : notifications.unread}
								</Badge>
							)}
						</button>
					</PopoverTrigger>
					<PopoverContent align="end" className="w-80 p-0">
						<div className="flex items-center justify-between border-b px-4 py-3">
							<p className="text-sm font-semibold">Notificaciones</p>
							<Link href="/panel/notificaciones" className="text-primary text-xs font-semibold">
								Ver todas
							</Link>
						</div>
						{notifications.items.length === 0 ? (
							<p className="text-muted-foreground px-4 py-6 text-center text-sm">
								No hay notificaciones para este rol.
							</p>
						) : (
							<ul className="max-h-80 divide-y overflow-y-auto">
								{notifications.items.map((item) => (
									<li key={item.notificacion_id}>
										<Link
											href={item.accion_url ?? "/panel/notificaciones"}
											className="hover:bg-accent block px-4 py-3 transition"
										>
											<div className="flex items-start justify-between gap-2">
												<p className="text-sm font-medium">{item.mensaje}</p>
												{!item.leida && (
													<span
														className="bg-primary mt-1 size-2 shrink-0 rounded-full"
														aria-label="Sin leer"
													/>
												)}
											</div>
											<p className="text-muted-foreground mt-1 text-xs">
												{formatNotificationDate(item.fecha_creacion)}
											</p>
										</Link>
									</li>
								))}
							</ul>
						)}
					</PopoverContent>
				</Popover>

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
							<Link href="/panel/mi-cuenta/perfil">
								<UserRound className="mr-2 size-4" aria-hidden="true" />
								Mi cuenta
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
