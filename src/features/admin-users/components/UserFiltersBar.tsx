"use client";

import { Button, Card, Input, Label, Select } from "@/components/ui";

import type { AdminUserListFilters, AdminUserStatusFilter } from "../types";

interface UserFiltersBarProps {
	filters: AdminUserListFilters;
	search: string;
	isFetching?: boolean;
	onSearchChange: (value: string) => void;
	onStatusChange: (value: AdminUserStatusFilter) => void;
	onStaffChange: (value: AdminUserListFilters["staff"]) => void;
	onSuperuserChange: (value: AdminUserListFilters["superuser"]) => void;
	onReset: () => void;
}

export function UserFiltersBar({
	filters,
	search,
	isFetching,
	onSearchChange,
	onStatusChange,
	onStaffChange,
	onSuperuserChange,
	onReset,
}: UserFiltersBarProps) {
	const hasActiveFilters =
		search !== "" ||
		filters.status !== "active" ||
		filters.staff !== "" ||
		filters.superuser !== "";

	return (
		<Card padding="sm" className="p-4">
			<div className="flex flex-col gap-3 lg:flex-row lg:items-end">
				<div className="flex flex-col gap-1.5 lg:max-w-xs lg:flex-1">
					<Label htmlFor="admin-user-search" className="text-muted-foreground text-xs">
						Buscar
					</Label>
					<Input
						id="admin-user-search"
						inputSize="sm"
						placeholder="Usuario, email o nombre…"
						value={search}
						onChange={(e) => onSearchChange(e.target.value)}
					/>
				</div>
				<div className="flex flex-col gap-1.5 lg:w-56">
					<Label htmlFor="admin-user-status" className="text-muted-foreground text-xs">
						Estado
					</Label>
					<Select
						id="admin-user-status"
						size="sm"
						value={filters.status}
						onChange={(e) => onStatusChange(e.target.value as AdminUserStatusFilter)}
					>
						<option value="active">Activos</option>
						<option value="inactive">Inactivos</option>
						<option value="all">Todos (incluye inactivos)</option>
					</Select>
				</div>
				<div className="flex flex-col gap-1.5 lg:w-40">
					<Label htmlFor="admin-user-staff" className="text-muted-foreground text-xs">
						Staff
					</Label>
					<Select
						id="admin-user-staff"
						size="sm"
						value={filters.staff}
						onChange={(e) => onStaffChange(e.target.value as AdminUserListFilters["staff"])}
					>
						<option value="">Todos</option>
						<option value="true">Solo staff</option>
						<option value="false">No staff</option>
					</Select>
				</div>
				<div className="flex flex-col gap-1.5 lg:w-48">
					<Label htmlFor="admin-user-superuser" className="text-muted-foreground text-xs">
						Superusuario
					</Label>
					<Select
						id="admin-user-superuser"
						size="sm"
						value={filters.superuser}
						onChange={(e) => onSuperuserChange(e.target.value as AdminUserListFilters["superuser"])}
					>
						<option value="">Todos</option>
						<option value="true">Solo superusuario</option>
						<option value="false">No superusuario</option>
					</Select>
				</div>
				<Button
					type="button"
					size="sm"
					variant="outline"
					onClick={onReset}
					disabled={!hasActiveFilters}
					className="self-start lg:self-auto"
				>
					Limpiar
				</Button>
				{isFetching ? (
					<span className="text-muted-foreground text-xs lg:pb-1.5" role="status">
						Actualizando…
					</span>
				) : null}
			</div>
		</Card>
	);
}
