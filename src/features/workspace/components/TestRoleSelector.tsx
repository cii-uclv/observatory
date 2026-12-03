"use client";

import { Check, ChevronDown } from "lucide-react";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui";
import { cn } from "@/lib/utils";

import { getWorkspaceRoleLabel, WORKSPACE_ROLES } from "../const/roles";
import type { WorkspaceRole, WorkspaceRoleGroup } from "../types";

const GROUP_LABELS: Record<WorkspaceRoleGroup, string> = {
	human: "Roles humanos",
	public: "Usuario público",
	system: "Simulación del sistema",
};

interface TestRoleSelectorProps {
	role: WorkspaceRole;
	onChange: (role: WorkspaceRole) => void;
	className?: string;
}

/**
 * Demo-only role selector shown in the sidebar footer.
 *
 * `ANA-T` is never listed: it is historical and not assignable. The active
 * role is marked with a check and `aria-current`.
 */
export function TestRoleSelector({ role, onChange, className }: TestRoleSelectorProps) {
	const groups: WorkspaceRoleGroup[] = ["human", "public", "system"];

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					className={cn(
						"border-input bg-background hover:bg-accent focus-visible:ring-ring flex h-10 w-full items-center justify-between gap-2 rounded-md border px-3 text-sm transition focus-visible:ring-2 focus-visible:outline-none",
						className
					)}
					aria-label={`Rol de prueba actual: ${getWorkspaceRoleLabel(role)} (${role}). Cambiar rol`}
				>
					<span className="flex min-w-0 items-center gap-2">
						<span className="text-muted-foreground text-xs">Rol</span>
						<span className="truncate font-semibold">{role}</span>
					</span>
					<ChevronDown className="size-4 shrink-0 opacity-70" aria-hidden="true" />
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="w-64">
				{groups.map((group, index) => {
					const roles = WORKSPACE_ROLES.filter((entry) => entry.group === group);
					if (roles.length === 0) {
						return null;
					}

					return (
						<div key={group}>
							{index > 0 && <DropdownMenuSeparator />}
							<DropdownMenuLabel>{GROUP_LABELS[group]}</DropdownMenuLabel>
							{roles.map((entry) => {
								const active = entry.code === role;
								return (
									<DropdownMenuItem
										key={entry.code}
										onSelect={() => onChange(entry.code)}
										aria-current={active ? "true" : undefined}
										className={cn("gap-2", active && "bg-accent")}
									>
										<Check
											className={cn("size-4", active ? "opacity-100" : "opacity-0")}
											aria-hidden="true"
										/>
										<span className="flex min-w-0 flex-col">
											<span className="truncate text-sm font-medium">
												{entry.label}
												{entry.group === "system" && (
													<span className="text-muted-foreground"> (solo lectura)</span>
												)}
											</span>
											<span className="text-muted-foreground text-xs">{entry.code}</span>
										</span>
									</DropdownMenuItem>
								);
							})}
						</div>
					);
				})}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
