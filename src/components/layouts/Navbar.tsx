"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
	ChevronDown,
	CircleAlert,
	LayoutDashboard,
	LogOut,
	Menu,
	ShieldCheck,
	UserRound,
	X,
} from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	Skeleton,
} from "@/components/ui";
import { NAVIGATION_CTA, NAVIGATION_MAIN, NAVIGATION_PANEL_CTA } from "@/const";
import { AuthSession, getRoleLabel, hasAdminRole, useLogout, useSession } from "@/features/auth";
import { getApiErrorMessage } from "@/lib/api";
import { buildProfilePath } from "@/lib/auth/redirect";
import { cn } from "@/lib/utils";

import Logo from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function getDisplayName(session: AuthSession): string {
	const fullName = [session.user.first_name, session.user.last_name]
		.filter(Boolean)
		.join(" ")
		.trim();
	return fullName || session.user.username;
}

function getInitials(session: AuthSession): string {
	const initials = [session.user.first_name, session.user.last_name]
		.filter(Boolean)
		.map((part) => part.charAt(0))
		.join("")
		.toUpperCase();
	return initials || session.user.username.slice(0, 2).toUpperCase();
}

export function Navbar() {
	const [open, setOpen] = useState(false);
	const pathname = usePathname();
	const { session, isLoading } = useSession();
	const { mutate: logout, isPending: isLoggingOut, error: logoutError } = useLogout();
	const isAdmin = session ? hasAdminRole(session.roles) : false;

	const navigationItems = NAVIGATION_MAIN.filter((item) => {
		if (item.requiresAuth && !session) return false;
		if (
			item.roles?.length &&
			!(session && session.roles.some((role) => item.roles?.includes(role)))
		) {
			return false;
		}
		return true;
	});

	function closeMenu() {
		setOpen(false);
	}

	function handleLogout() {
		closeMenu();
		logout();
	}

	return (
		<>
			<header className="border-border/80 bg-background/88 fixed top-0 left-0 z-50 w-full border-b backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
					<div className="flex items-center gap-4">
						<Logo />
						<span className="bg-border hidden h-5 w-px lg:block" aria-hidden="true" />
						<span className="text-muted-foreground hidden font-mono text-[0.62rem] tracking-[0.16em] uppercase lg:block">
							Observatorio de datos
						</span>
					</div>

					<nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
						{navigationItems.map((item) => {
							const active = pathname === item.href;
							return (
								<Link
									key={item.href}
									href={item.href}
									onClick={closeMenu}
									className={cn(
										"relative px-3 py-2 text-sm font-medium transition-colors",
										active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
									)}
								>
									{item.label}
									{active && (
										<span
											className="bg-primary absolute inset-x-3 -bottom-[1.21rem] h-px"
											aria-hidden="true"
										/>
									)}
								</Link>
							);
						})}
					</nav>

					<div className="flex items-center gap-2">
						<ThemeToggle />
						<div className="hidden items-center gap-3 md:flex">
							{isLoading ? (
								<Skeleton className="h-9 w-28" aria-hidden="true" />
							) : session ? (
								<>
									<Link
										href={NAVIGATION_PANEL_CTA.href}
										className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium transition-colors"
										onClick={closeMenu}
									>
										{NAVIGATION_PANEL_CTA.label}
									</Link>
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<button
												type="button"
												className="border-border bg-surface-1 hover:bg-accent focus-visible:ring-ring flex items-center gap-2 rounded-md border py-1.5 pr-3 pl-1.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:outline-none"
												aria-label={`Menú de usuario de ${getDisplayName(session)}`}
											>
												<span
													className="bg-primary/15 text-primary border-primary/30 flex size-7 items-center justify-center rounded border font-mono text-[0.65rem] font-semibold"
													aria-hidden="true"
												>
													{getInitials(session)}
												</span>
												<span className="max-w-28 truncate">{getDisplayName(session)}</span>
												<ChevronDown className="text-muted-foreground size-4" aria-hidden="true" />
											</button>
										</DropdownMenuTrigger>
										<DropdownMenuContent align="end" className="w-64">
											<DropdownMenuLabel className="flex flex-col gap-1 px-2 py-2">
												<span className="text-sm font-semibold">{getDisplayName(session)}</span>
												<span className="text-muted-foreground font-mono text-xs font-normal">
													@{session.user.username}
												</span>
												{session.roles.length > 0 && (
													<div className="mt-1 flex flex-wrap gap-1">
														{session.roles.map((role) => (
															<Badge key={role} variant="outline" size="xs">
																{getRoleLabel(role)}
															</Badge>
														))}
													</div>
												)}
											</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem asChild>
												<Link href={NAVIGATION_PANEL_CTA.href}>
													<LayoutDashboard className="mr-2 size-4" aria-hidden="true" />
													{NAVIGATION_PANEL_CTA.label}
												</Link>
											</DropdownMenuItem>
											<DropdownMenuItem asChild>
												<Link href={buildProfilePath(session.user.username)}>
													<UserRound className="mr-2 size-4" aria-hidden="true" />
													Mi perfil
												</Link>
											</DropdownMenuItem>
											{isAdmin && (
												<DropdownMenuItem asChild>
													<Link href="/panel/administracion/usuarios">
														<ShieldCheck className="mr-2 size-4" aria-hidden="true" />
														Usuarios
													</Link>
												</DropdownMenuItem>
											)}
											<DropdownMenuSeparator />
											<DropdownMenuItem
												className="text-destructive focus:text-destructive"
												disabled={isLoggingOut}
												onSelect={handleLogout}
											>
												<LogOut className="mr-2 size-4" aria-hidden="true" />
												{isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</>
							) : (
								<Link
									href={NAVIGATION_CTA.href}
									className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium transition-colors"
									onClick={closeMenu}
								>
									{NAVIGATION_CTA.label}
								</Link>
							)}
						</div>

						<button
							type="button"
							onClick={() => setOpen((v) => !v)}
							className="border-border text-foreground hover:bg-accent focus-visible:ring-ring inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:outline-none md:hidden"
							aria-label={open ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
							aria-expanded={open}
							aria-controls="mobile-navigation"
						>
							{open ? (
								<X className="size-4" aria-hidden="true" />
							) : (
								<Menu className="size-4" aria-hidden="true" />
							)}
						</button>
					</div>
				</div>
			</header>

			{logoutError && (
				<div className="fixed top-20 right-4 z-[60] w-[calc(100%-2rem)] max-w-sm">
					<Alert variant="destructive" icon={<CircleAlert size={18} />}>
						<AlertTitle>No se pudo cerrar sesión</AlertTitle>
						<AlertDescription>
							{getApiErrorMessage(logoutError, "Inténtalo de nuevo. Tu sesión sigue activa.")}
						</AlertDescription>
					</Alert>
				</div>
			)}

			<nav
				id="mobile-navigation"
				aria-label="Navegación móvil"
				className={cn(
					"border-border bg-background/96 fixed top-16 left-0 z-40 w-full border-b backdrop-blur-md md:hidden",
					open ? "block" : "hidden"
				)}
			>
				<div className="mx-auto max-w-7xl px-4 py-4">
					<p className="text-muted-foreground mb-4 font-mono text-[0.62rem] tracking-[0.16em] uppercase">
						Navegación
					</p>
					<ul className="flex flex-col">
						{navigationItems.map((item, index) => {
							const active = pathname === item.href;
							return (
								<li key={item.href} className="border-border border-t first:border-t-0">
									<Link
										href={item.href}
										onClick={closeMenu}
										className={cn(
											"flex items-center gap-3 py-3 text-sm font-medium transition-colors",
											active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
										)}
									>
										<span className="text-primary w-6 font-mono text-[0.65rem] tracking-[0.1em]">
											{String(index + 1).padStart(2, "0")}
										</span>
										{item.label}
									</Link>
								</li>
							);
						})}
					</ul>

					<div className="border-border mt-4 border-t pt-4">
						{isLoading ? (
							<Skeleton className="h-10 w-full" aria-hidden="true" />
						) : session ? (
							<div className="flex flex-col gap-3">
								<div>
									<p className="text-sm font-semibold">{getDisplayName(session)}</p>
									<p className="text-muted-foreground font-mono text-xs">
										@{session.user.username}
									</p>
									{session.roles.length > 0 && (
										<div className="mt-2 flex flex-wrap gap-1">
											{session.roles.map((role) => (
												<Badge key={role} variant="outline" size="xs">
													{getRoleLabel(role)}
												</Badge>
											))}
										</div>
									)}
								</div>
								<Link
									href={NAVIGATION_PANEL_CTA.href}
									onClick={closeMenu}
									className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors"
								>
									{NAVIGATION_PANEL_CTA.label}
								</Link>
								<Link
									href={buildProfilePath(session.user.username)}
									onClick={closeMenu}
									className="text-muted-foreground hover:text-foreground text-sm"
								>
									Mi perfil
								</Link>
								{isAdmin && (
									<Link
										href="/panel/administracion/usuarios"
										onClick={closeMenu}
										className="text-muted-foreground hover:text-foreground text-sm"
									>
										Usuarios
									</Link>
								)}
								<Button
									type="button"
									variant="outline"
									loading={isLoggingOut}
									onClick={handleLogout}
								>
									Cerrar sesión
								</Button>
							</div>
						) : (
							<Link
								href={NAVIGATION_CTA.href}
								onClick={closeMenu}
								className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors"
							>
								{NAVIGATION_CTA.label}
							</Link>
						)}
					</div>
				</div>
			</nav>
		</>
	);
}
