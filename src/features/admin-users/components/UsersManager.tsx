"use client";

import { useEffect, useMemo, useState } from "react";

import { Alert, Button, Card, Skeleton } from "@/components/ui";
import { getApiErrorMessage } from "@/lib/api";
import { PAGINATION } from "@/lib/constants";

import { useAdminUsers, useDeleteAdminUser } from "../hooks/useAdminUsers";
import type { AdminUser, AdminUserListFilters, AdminUserStatusFilter } from "../types";

import { DeleteUserDialog } from "./DeleteUserDialog";
import { UserCard } from "./UserCard";
import { UserFiltersBar } from "./UserFiltersBar";
import { UserTable } from "./UserTable";

interface UsersManagerProps {
	currentUserId?: number;
}

const PAGE_SIZE = PAGINATION.DEFAULT_PAGE_SIZE;

export function UsersManager({ currentUserId }: UsersManagerProps) {
	const [filters, setFilters] = useState<AdminUserListFilters>({
		search: "",
		status: "active",
		staff: "",
		superuser: "",
	});
	const [searchInput, setSearchInput] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [page, setPage] = useState(1);
	const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
	const [deleteError, setDeleteError] = useState<string | null>(null);
	const [feedback, setFeedback] = useState<string | null>(null);

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchInput.trim());
			setPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [searchInput]);

	const apiFilters = useMemo(
		() => ({
			search: debouncedSearch || undefined,
			is_active:
				filters.status === "active" ? true : filters.status === "inactive" ? false : undefined,
			include_inactive: filters.status === "all" ? true : undefined,
			is_staff: filters.staff === "" ? undefined : filters.staff === "true",
			is_superuser: filters.superuser === "" ? undefined : filters.superuser === "true",
			page,
			page_size: PAGE_SIZE,
		}),
		[debouncedSearch, filters.status, filters.staff, filters.superuser, page]
	);

	const {
		users,
		page: pagination,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
	} = useAdminUsers(apiFilters);
	const deleteMutation = useDeleteAdminUser();

	function handleSearchChange(value: string) {
		setSearchInput(value);
		setFilters((current) => ({ ...current, search: value }));
	}

	function handleStatusChange(status: AdminUserStatusFilter) {
		setFilters((current) => ({ ...current, status }));
		setPage(1);
	}

	function handleStaffChange(staff: AdminUserListFilters["staff"]) {
		setFilters((current) => ({ ...current, staff }));
		setPage(1);
	}

	function handleSuperuserChange(superuser: AdminUserListFilters["superuser"]) {
		setFilters((current) => ({ ...current, superuser }));
		setPage(1);
	}

	function resetFilters() {
		setSearchInput("");
		setDebouncedSearch("");
		setFilters({ search: "", status: "active", staff: "", superuser: "" });
		setPage(1);
	}

	function askDelete(user: AdminUser) {
		setDeleteError(null);
		setDeletingUser(user);
	}

	async function confirmDelete() {
		if (!deletingUser) return;
		setDeleteError(null);
		try {
			await deleteMutation.mutateAsync(deletingUser.user_id);
			setFeedback(`El usuario ${deletingUser.username} fue eliminado lógicamente.`);
			const deletedId = deletingUser.user_id;
			setDeletingUser(null);
			if (users.length === 1 && page > 1) {
				setPage((current) => Math.max(1, current - 1));
			}
			if (currentUserId === deletedId) {
				refetch();
			}
		} catch (deleteFailure) {
			setDeleteError(getApiErrorMessage(deleteFailure, "No se pudo eliminar el usuario."));
		}
	}

	const isLastPage = !pagination || page >= pagination.total_pages || pagination.total_pages === 0;

	return (
		<div className="space-y-4">
			<UserFiltersBar
				filters={filters}
				search={searchInput}
				isFetching={isFetching}
				onSearchChange={handleSearchChange}
				onStatusChange={handleStatusChange}
				onStaffChange={handleStaffChange}
				onSuperuserChange={handleSuperuserChange}
				onReset={resetFilters}
			/>

			{feedback ? (
				<Alert variant="success">
					<p role="status">{feedback}</p>
				</Alert>
			) : null}

			<Card className="p-4 sm:p-5">
				{isLoading ? (
					<div className="space-y-3" aria-busy="true" aria-label="Cargando usuarios">
						<Skeleton className="h-12 w-full" />
						<Skeleton className="h-12 w-full" />
						<Skeleton className="h-12 w-full" />
					</div>
				) : null}

				{isError ? (
					<div className="space-y-3">
						<Alert variant="destructive">
							{getApiErrorMessage(error, "No se pudieron cargar los usuarios.")}
						</Alert>
						<Button type="button" size="sm" variant="outline" onClick={refetch}>
							Reintentar
						</Button>
					</div>
				) : null}

				{!isLoading && !isError && users.length === 0 ? (
					<div className="py-10 text-center">
						<p className="text-sm font-medium">No se encontraron usuarios</p>
						<p className="text-muted-foreground mt-1 text-sm">
							Ajusta la búsqueda o los filtros para ampliar los resultados.
						</p>
					</div>
				) : null}

				{!isLoading && !isError && users.length > 0 ? (
					<>
						<div className="hidden md:block">
							<UserTable
								users={users}
								currentUserId={currentUserId}
								deletePending={deleteMutation.isPending}
								onDelete={askDelete}
							/>
						</div>
						<div className="grid grid-cols-1 gap-3 md:hidden">
							{users.map((user) => (
								<UserCard
									key={user.user_id}
									user={user}
									currentUserId={currentUserId}
									deletePending={deleteMutation.isPending}
									onDelete={askDelete}
								/>
							))}
						</div>
					</>
				) : null}

				{pagination && !isError && !isLoading ? (
					<div className="text-muted-foreground mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
						<span>
							{pagination.count} usuarios — página {pagination.current_page} de{" "}
							{Math.max(pagination.total_pages, 1)}
						</span>
						<div className="flex gap-2">
							<Button
								type="button"
								size="sm"
								disabled={page <= 1 || isFetching}
								onClick={() => setPage((current) => Math.max(1, current - 1))}
							>
								Anterior
							</Button>
							<Button
								type="button"
								size="sm"
								disabled={isLastPage || isFetching}
								onClick={() => setPage((current) => current + 1)}
							>
								Siguiente
							</Button>
						</div>
					</div>
				) : null}
			</Card>

			{deletingUser ? (
				<DeleteUserDialog
					user={deletingUser}
					currentUserId={currentUserId}
					open
					onOpenChange={(open) => {
						if (!open) {
							setDeletingUser(null);
							setDeleteError(null);
						}
					}}
					isPending={deleteMutation.isPending}
					error={deleteError}
					onConfirm={confirmDelete}
				/>
			) : null}
		</div>
	);
}
