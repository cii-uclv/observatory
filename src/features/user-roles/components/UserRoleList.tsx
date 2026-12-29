"use client";

import { useEffect, useState } from "react";

import { MoreHorizontal, Pencil, RefreshCw } from "lucide-react";

import {
	Badge,
	Button,
	Checkbox,
	Combobox,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	Input,
	Label,
	Select,
	Textarea,
} from "@/components/ui";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

import { useRoleOptions, useUserOption, useUserOptions, useUserRoleAssignments } from "../hooks";
import type { TemporalStatus, UserRoleAssignment, UserRoleAssignmentUpdate } from "../types";

import { ExpirationDateTimeField } from "./ExpirationDateTimeField";

const TEMPORAL_STATUS_OPTIONS: { value: TemporalStatus; label: string }[] = [
	{ value: "VIGENTE", label: "Vigente" },
	{ value: "VENCIDO", label: "Vencido" },
	{ value: "INACTIVO", label: "Inactivo" },
];

type DerivedStatus = "VIGENTE" | "VENCIDA" | "INACTIVA" | "REVOCADA";

function deriveStatus(assignment: UserRoleAssignment): {
	status: DerivedStatus;
	label: string;
	variant: "success" | "destructive" | "secondary";
	detail: string;
} {
	if (assignment.revoked_at) {
		return {
			status: "REVOCADA",
			label: "Revocada",
			variant: "secondary",
			detail: `Revocada el ${new Date(assignment.revoked_at).toLocaleString("es-ES")}`,
		};
	}
	if (!assignment.is_active) {
		return {
			status: "INACTIVA",
			label: "Inactiva",
			variant: "secondary",
			detail: "Asignación desactivada",
		};
	}
	if (assignment.temporal_status === "VENCIDO" || !assignment.is_valid) {
		return {
			status: "VENCIDA",
			label: "Vencida",
			variant: "destructive",
			detail: assignment.expires_at
				? `Venció el ${new Date(assignment.expires_at).toLocaleDateString()}`
				: "Asignación vencida",
		};
	}
	return {
		status: "VIGENTE",
		label: "Vigente",
		variant: "success",
		detail: "Asignación válida y activa",
	};
}

function statusBadge(assignment: UserRoleAssignment) {
	const { label, variant, detail } = deriveStatus(assignment);
	return (
		<Badge variant={variant} size="sm" title={detail}>
			{label}
		</Badge>
	);
}

function isPastDateTime(value: number): boolean {
	return value <= Date.now();
}

function toDatetimeLocal(value: string | null): string {
	if (!value) return "";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	const pad = (part: number) => String(part).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

interface UserRoleListProps {
	onSelectProfile?: (userId: number, roleCode: string) => void;
	userIdFilter?: number;
	roleIdFilter?: number;
	onUserIdFilterChange?: (userId: number | undefined) => void;
	onRoleIdFilterChange?: (roleId: number | undefined) => void;
}

export function UserRoleList({
	onSelectProfile,
	userIdFilter,
	roleIdFilter,
	onUserIdFilterChange,
	onRoleIdFilterChange,
}: UserRoleListProps = {}) {
	const [searchInput, setSearchInput] = useState("");
	const [appliedSearch, setAppliedSearch] = useState("");
	const [userSearch, setUserSearch] = useState("");
	const [temporalStatus, setTemporalStatus] = useState<TemporalStatus | "">("");
	const [ordering, setOrdering] = useState<"" | "recent" | "role_priority">("");
	const [page, setPage] = useState(1);
	const [revoking, setRevoking] = useState<UserRoleAssignment | null>(null);
	const [revokeReason, setRevokeReason] = useState("");
	const [editing, setEditing] = useState<UserRoleAssignment | null>(null);
	const [editExpiresAt, setEditExpiresAt] = useState("");
	const [editInitialExpiresAt, setEditInitialExpiresAt] = useState("");
	const [editActive, setEditActive] = useState(true);
	const [editReason, setEditReason] = useState("");
	const [editError, setEditError] = useState<string | null>(null);
	const [feedback, setFeedback] = useState<string | null>(null);

	const debouncedUserSearch = useDebouncedValue(userSearch.trim(), 300);

	useEffect(() => {
		const timer = setTimeout(() => {
			setAppliedSearch(searchInput.trim());
			setPage(1);
		}, 450);
		return () => clearTimeout(timer);
	}, [searchInput]);

	const usersQuery = useUserOptions(debouncedUserSearch || undefined);
	const selectedUserQuery = useUserOption(userIdFilter ?? null);
	const rolesQuery = useRoleOptions();

	const {
		assignments,
		page: pagination,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
		updateAssignment,
		updateAssignmentPending,
		deleteAssignment,
		deleteAssignmentPending,
	} = useUserRoleAssignments({
		user_id: userIdFilter,
		role_id: roleIdFilter,
		search: appliedSearch || undefined,
		temporal_status: temporalStatus || undefined,
		ordering: ordering || undefined,
		page,
		page_size: 10,
	});

	const isLastPage = !pagination || page >= pagination.total_pages || pagination.total_pages === 0;

	const userFilterOptions = (() => {
		const options = usersQuery.data ?? [];
		const selected = selectedUserQuery.data;
		if (selected && !options.some((user) => user.user_id === selected.user_id)) {
			return [selected, ...options];
		}
		return options;
	})();

	const userComboboxOptions = [
		{ value: "", label: "Todos los usuarios" },
		...userFilterOptions.map((user) => ({
			value: String(user.user_id),
			label: `${user.username} · ${user.first_name} ${user.last_name}`.trim(),
			description: user.email,
		})),
	];

	const roleFilterOptions = rolesQuery.data ?? [];

	function startEdit(assignment: UserRoleAssignment) {
		setRevoking(null);
		setEditError(null);
		setEditing(assignment);
		const initialExpiresAt = toDatetimeLocal(assignment.expires_at);
		setEditExpiresAt(initialExpiresAt);
		setEditInitialExpiresAt(initialExpiresAt);
		setEditActive(assignment.is_active);
		setEditReason(assignment.assignment_reason);
	}

	function startRevoke(assignment: UserRoleAssignment) {
		setEditing(null);
		setEditError(null);
		setRevoking(assignment);
		setRevokeReason("");
	}

	async function confirmRevoke() {
		if (!revoking) return;
		try {
			await deleteAssignment({
				id: revoking.assignment_id,
				reason: revokeReason.trim() || undefined,
			});
			setFeedback(`Asignación #${revoking.assignment_id} revocada.`);
			setRevoking(null);
			setRevokeReason("");
		} catch (err) {
			setFeedback(getApiErrorMessage(err, "No se pudo revocar la asignación."));
		}
	}

	async function confirmEdit() {
		if (!editing) return;
		setEditError(null);

		const existingExpiry = editing.expires_at ? new Date(editing.expires_at).getTime() : null;
		const parsedNextExpiry = editExpiresAt ? new Date(editExpiresAt).getTime() : null;
		if (parsedNextExpiry !== null && Number.isNaN(parsedNextExpiry)) {
			setEditError("La fecha de expiración no es válida.");
			return;
		}

		const reason = editReason.trim();
		if (reason.length < 10) {
			setEditError("La razón de la asignación debe tener al menos 10 caracteres.");
			return;
		}

		const payload: UserRoleAssignmentUpdate = {};
		if (editExpiresAt !== editInitialExpiresAt) {
			payload.expires_at =
				parsedNextExpiry === null ? null : new Date(parsedNextExpiry).toISOString();
		}
		if (editActive !== editing.is_active) {
			payload.is_active = editActive;
		}
		if (reason !== editing.assignment_reason.trim()) {
			payload.assignment_reason = reason;
		}

		const effectiveActive = payload.is_active !== undefined ? editActive : editing.is_active;
		const effectiveExpiry =
			payload.expires_at !== undefined
				? payload.expires_at === null
					? null
					: new Date(payload.expires_at).getTime()
				: existingExpiry;
		if (effectiveActive && effectiveExpiry !== null && isPastDateTime(effectiveExpiry)) {
			setEditError(
				"La asignación está vencida. Define una fecha futura, déjala permanente o desactívala para poder guardar."
			);
			return;
		}

		if (Object.keys(payload).length === 0) {
			setEditing(null);
			return;
		}

		try {
			await updateAssignment({ id: editing.assignment_id, data: payload });
			setFeedback(`Asignación #${editing.assignment_id} actualizada.`);
			setEditing(null);
		} catch (err) {
			setEditError(getApiErrorMessage(err, "No se pudo actualizar la asignación."));
		}
	}

	function changeUserFilter(value: string) {
		onUserIdFilterChange?.(value ? Number(value) : undefined);
		setPage(1);
	}

	function changeRoleFilter(value: string) {
		onRoleIdFilterChange?.(value ? Number(value) : undefined);
		setPage(1);
	}

	function resetFilters() {
		setSearchInput("");
		setAppliedSearch("");
		setUserSearch("");
		setTemporalStatus("");
		setOrdering("");
		onUserIdFilterChange?.(undefined);
		onRoleIdFilterChange?.(undefined);
		setPage(1);
	}

	if (isLoading) {
		return (
			<div className="py-12 text-center">
				<p className="text-muted-foreground">Cargando asignaciones...</p>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="flex flex-1 flex-wrap items-end gap-3">
					<div className="flex w-full flex-col gap-1.5 sm:w-56">
						<Label htmlFor="assignment-search" className="text-muted-foreground text-xs">
							Buscar
						</Label>
						<Input
							id="assignment-search"
							inputSize="sm"
							placeholder="Usuario o rol…"
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
						/>
					</div>
					<div className="flex w-full flex-col gap-1.5 sm:w-56">
						<Label htmlFor="assignment-user" className="text-muted-foreground text-xs">
							Usuario
						</Label>
						<Combobox
							id="assignment-user"
							size="sm"
							value={userIdFilter ? String(userIdFilter) : ""}
							onChange={changeUserFilter}
							options={userComboboxOptions}
							placeholder="Todos los usuarios"
							searchPlaceholder="Buscar usuario…"
							emptyMessage="No se encontraron usuarios"
							isLoading={usersQuery.isLoading}
							searchValue={userSearch}
							onSearchChange={setUserSearch}
						/>
					</div>
					<div className="flex w-full flex-col gap-1.5 sm:w-52">
						<Label htmlFor="assignment-role" className="text-muted-foreground text-xs">
							Rol
						</Label>
						<Select
							id="assignment-role"
							size="sm"
							value={roleIdFilter ?? ""}
							onChange={(e) => changeRoleFilter(e.target.value)}
						>
							<option value="">Todos los roles</option>
							{roleFilterOptions.map((role) => (
								<option key={role.role_id} value={role.role_id}>
									{role.code} — {role.full_name}
								</option>
							))}
						</Select>
					</div>
					<div className="flex flex-col gap-1.5 sm:w-40">
						<Label htmlFor="assignment-status" className="text-muted-foreground text-xs">
							Estado
						</Label>
						<Select
							id="assignment-status"
							size="sm"
							value={temporalStatus}
							onChange={(e) => {
								setTemporalStatus(e.target.value as TemporalStatus | "");
								setPage(1);
							}}
						>
							<option value="">Todos</option>
							{TEMPORAL_STATUS_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</Select>
					</div>
					<div className="flex flex-col gap-1.5 sm:w-44">
						<Label htmlFor="assignment-ordering" className="text-muted-foreground text-xs">
							Orden
						</Label>
						<Select
							id="assignment-ordering"
							size="sm"
							value={ordering}
							onChange={(e) => {
								setOrdering(e.target.value as "" | "recent" | "role_priority");
								setPage(1);
							}}
						>
							<option value="">Por defecto</option>
							<option value="recent">Más recientes</option>
							<option value="role_priority">Prioridad de rol</option>
						</Select>
					</div>
					<Button
						type="button"
						size="sm"
						variant="ghost"
						onClick={resetFilters}
						className="self-start sm:self-auto"
					>
						Limpiar filtros
					</Button>
				</div>
				<Button
					size="sm"
					variant="outline"
					onClick={() => void refetch()}
					disabled={isFetching}
					aria-label="Refrescar asignaciones"
					title="Refrescar"
					className="self-start px-2 sm:self-auto"
				>
					<RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
				</Button>
			</div>

			{isFetching && !isLoading ? (
				<p className="text-muted-foreground text-sm" role="status">
					Actualizando…
				</p>
			) : null}
			{feedback && (
				<p className="text-muted-foreground text-sm" role="status">
					{feedback}
				</p>
			)}
			{isError && (
				<p className="text-destructive text-sm" role="alert">
					{getApiErrorMessage(error, "Error al cargar asignaciones.")}
				</p>
			)}

			<div className="overflow-x-auto">
				<table className="w-full text-sm">
					<thead>
						<tr className="text-muted-foreground border-b text-left text-xs tracking-wide uppercase">
							<th className="pr-4 pb-3 font-medium">Usuario</th>
							<th className="pr-4 pb-3 font-medium">Rol</th>
							<th className="pr-4 pb-3 font-medium">Vigencia</th>
							<th className="pr-4 pb-3 font-medium">Estado</th>
							<th className="pr-4 pb-3 font-medium">Razón</th>
							<th className="pb-3 text-right font-medium">Acciones</th>
						</tr>
					</thead>
					<tbody>
						{assignments.map((a) => (
							<tr
								key={a.assignment_id}
								className="hover:bg-muted/40 border-b align-middle transition-colors"
							>
								<td className="py-3 pr-4">
									<div className="font-medium">
										{`${a.user.first_name} ${a.user.last_name}`.trim() || a.user.username}
									</div>
									<div className="text-muted-foreground text-xs">
										{a.user.username} · {a.user.email}
									</div>
								</td>
								<td className="py-3 pr-4">
									<div className="font-mono text-xs font-semibold">{a.role.code}</div>
									<div className="text-muted-foreground text-xs">{a.role.full_name}</div>
								</td>
								<td className="py-3 pr-4 text-xs whitespace-nowrap">
									<div>Desde {new Date(a.assigned_at).toLocaleDateString()}</div>
									<div className="text-muted-foreground">
										{a.expires_at
											? `Hasta ${new Date(a.expires_at).toLocaleDateString()}`
											: "Permanente"}
									</div>
								</td>
								<td className="py-3 pr-4">{statusBadge(a)}</td>
								<td className="max-w-xs py-3 pr-4 text-xs">
									<p className="line-clamp-1" title={a.assignment_reason}>
										{a.assignment_reason}
									</p>
								</td>
								<td className="py-3 text-right">
									<div className="flex items-center justify-end gap-2">
										<Button
											size="sm"
											variant="outline"
											onClick={() => startEdit(a)}
											aria-label={`Editar asignación de ${a.role.code} a ${a.user.username}`}
											title="Editar"
											className="px-2"
										>
											<Pencil className="size-4" aria-hidden="true" />
										</Button>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button
													size="sm"
													variant="outline"
													aria-label={`Más acciones para ${a.role.code} de ${a.user.username}`}
													className="px-2"
												>
													<MoreHorizontal className="size-4" aria-hidden="true" />
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent align="end">
												{onSelectProfile ? (
													<DropdownMenuItem
														onSelect={() => onSelectProfile(a.user.user_id, a.role.code)}
													>
														Perfil
													</DropdownMenuItem>
												) : null}
												<DropdownMenuItem
													className="text-destructive focus:text-destructive"
													disabled={a.revoked_at !== null}
													onSelect={() => startRevoke(a)}
												>
													Revocar
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
									</div>
								</td>
							</tr>
						))}
						{assignments.length === 0 && (
							<tr>
								<td colSpan={6} className="text-muted-foreground py-8 text-center">
									No se encontraron asignaciones
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<Dialog
				open={editing !== null}
				onOpenChange={(open) => {
					if (!open) setEditing(null);
				}}
			>
				<DialogContent className="animate-in fade-in-0 zoom-in-95 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden p-0 duration-150">
					{editing ? (
						<form
							className="flex min-h-0 flex-1 flex-col"
							onSubmit={(event) => {
								event.preventDefault();
								void confirmEdit();
							}}
						>
							<DialogHeader className="border-border border-b px-6 pt-6 pr-12 pb-5 text-left">
								<div className="flex flex-wrap items-center gap-2.5">
									<DialogTitle>Editar asignación</DialogTitle>
									<Badge variant="outline" size="sm" className="font-mono">
										#{editing.assignment_id}
									</Badge>
								</div>
								<DialogDescription className="mt-1.5 space-y-1">
									<span className="block">
										<span className="text-foreground font-medium">{editing.role.code}</span>
										<span> · {editing.role.full_name}</span>
										<span className="text-muted-foreground"> para </span>
										<span className="text-foreground font-medium">{editing.user.username}</span>
									</span>
									<span className="block text-xs">
										Asignada el{" "}
										{new Date(editing.assigned_at).toLocaleString("es-ES", {
											dateStyle: "medium",
											timeStyle: "short",
										})}
									</span>
								</DialogDescription>
							</DialogHeader>

							<div className="space-y-5 overflow-y-auto px-6 py-5">
								<div className="space-y-2">
									<div className="flex items-baseline justify-between gap-3">
										<label htmlFor="edit_expires_at" className="text-sm font-medium">
											Expiración
										</label>
										<span className="text-muted-foreground text-xs">Vacío = permanente</span>
									</div>
									<ExpirationDateTimeField
										id="edit_expires_at"
										value={editExpiresAt}
										onChange={(value) => {
											setEditError(null);
											setEditExpiresAt(value);
										}}
									/>
									<p className="text-muted-foreground text-xs leading-relaxed">
										Al elegir un día se asigna 23:59 por defecto. Puedes ajustar la hora.
									</p>
								</div>

								<Checkbox
									id="edit_is_active"
									label={<span className="font-medium">Asignación activa</span>}
									description="Permite usar el rol mientras esté dentro de su vigencia."
									checked={editActive}
									onChange={(e) => {
										setEditError(null);
										setEditActive(e.target.checked);
									}}
									containerClassName="border-border bg-surface-1 hover:bg-surface-2 w-full items-center rounded-md border px-3.5 py-3 transition-colors"
								/>

								<div className="space-y-2">
									<div className="flex items-baseline justify-between gap-3">
										<label htmlFor="edit_assignment_reason" className="text-sm font-medium">
											Razón de la asignación
										</label>
										<span
											className={cn(
												"text-xs tabular-nums",
												editReason.trim().length >= 10 ? "text-success" : "text-muted-foreground"
											)}
										>
											{editReason.trim().length}/10 mínimo
										</span>
									</div>
									<Textarea
										id="edit_assignment_reason"
										value={editReason}
										onChange={(e) => {
											setEditError(null);
											setEditReason(e.target.value);
										}}
										rows={4}
										placeholder="Motivo administrativo del cambio…"
									/>
									<p className="text-muted-foreground text-xs leading-relaxed">
										Describe por qué se modifica la vigencia o el estado de la asignación.
									</p>
								</div>

								{editError && (
									<p
										className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm"
										role="alert"
									>
										{editError}
									</p>
								)}
							</div>

							<DialogFooter className="border-border bg-surface-1/40 mt-0 flex flex-row justify-end gap-2 border-t px-6 py-4 sm:space-x-0">
								<Button
									type="button"
									variant="outline"
									onClick={() => setEditing(null)}
									disabled={updateAssignmentPending}
								>
									Cancelar
								</Button>
								<Button type="submit" loading={updateAssignmentPending}>
									{updateAssignmentPending ? "Guardando…" : "Guardar cambios"}
								</Button>
							</DialogFooter>
						</form>
					) : null}
				</DialogContent>
			</Dialog>

			{revoking && (
				<div className="border-border space-y-3 rounded-md border p-4">
					<p className="text-sm font-medium">
						Revocar rol {revoking.role.code} a {revoking.user.username}
					</p>
					<Textarea
						value={revokeReason}
						onChange={(e) => setRevokeReason(e.target.value)}
						placeholder="Motivo de la revocación (opcional)"
						rows={2}
					/>
					<div className="flex gap-2">
						<Button
							size="sm"
							variant="destructive"
							onClick={() => void confirmRevoke()}
							disabled={deleteAssignmentPending}
						>
							{deleteAssignmentPending ? "Revocando…" : "Confirmar revocación"}
						</Button>
						<Button size="sm" variant="outline" onClick={() => setRevoking(null)}>
							Cancelar
						</Button>
					</div>
				</div>
			)}

			{pagination && (
				<div className="text-muted-foreground flex items-center justify-between text-sm">
					<span>
						{pagination.count} resultados — página {pagination.current_page} de{" "}
						{Math.max(pagination.total_pages, 1)}
					</span>
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							disabled={page === 1 || isFetching}
							onClick={() => setPage((p) => Math.max(1, p - 1))}
						>
							Anterior
						</Button>
						<Button
							size="sm"
							disabled={isLastPage || isFetching}
							onClick={() => setPage((p) => p + 1)}
						>
							Siguiente
						</Button>
					</div>
				</div>
			)}
		</div>
	);
}
