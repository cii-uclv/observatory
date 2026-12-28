"use client";

import { useState } from "react";

import { Badge, Button, Card, Checkbox, Input, Label, Select, Textarea } from "@/components/ui";

import { useRoles } from "../hooks";
import type { BackendRole } from "../types";

import { RolePermissionsDialog } from "./RolePermissionsDialog";

const PAGE_SIZE = 10;

export function RolesManager() {
	const [search, setSearch] = useState("");
	const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");
	const [assignableFilter, setAssignableFilter] = useState<"" | "true" | "false">("");
	const [page, setPage] = useState(1);
	const [editing, setEditing] = useState<BackendRole | null>(null);
	const [permissionsRole, setPermissionsRole] = useState<BackendRole | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [form, setForm] = useState({
		code: "",
		full_name: "",
		description: "",
		is_active: true,
		is_assignable: true,
		display_order: 0,
	});

	const {
		roles,
		page: pagination,
		isLoading,
		isError,
		createRole,
		createRolePending,
		updateRole,
		updateRolePending,
		deleteRole,
		deleteRolePending,
	} = useRoles({
		search: search.trim() || undefined,
		is_active: activeFilter === "" ? undefined : activeFilter === "true",
		is_assignable: assignableFilter === "" ? undefined : assignableFilter === "true",
		include_inactive: activeFilter === "true" ? undefined : true,
		page,
		page_size: PAGE_SIZE,
	});

	function resetForm() {
		setEditing(null);
		setForm({
			code: "",
			full_name: "",
			description: "",
			is_active: true,
			is_assignable: true,
			display_order: 0,
		});
		setError(null);
	}

	function startEdit(role: BackendRole) {
		setEditing(role);
		setForm({
			code: role.code,
			full_name: role.full_name,
			description: role.description ?? "",
			is_active: role.is_active,
			is_assignable: role.is_assignable,
			display_order: role.display_order,
		});
		setError(null);
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError(null);
		const code = form.code.trim().toUpperCase();
		if (!/^[A-Z]{3}-[A-Z]$/.test(code)) {
			setError("El código debe tener formato XXX-X (ej. ADM-S).");
			return;
		}
		if (!form.full_name.trim()) {
			setError("El nombre completo es obligatorio.");
			return;
		}
		const payload = {
			code,
			full_name: form.full_name.trim(),
			description: form.description.trim() || null,
			is_active: form.is_active,
			is_assignable: form.is_assignable,
			display_order: Number(form.display_order) || 0,
		};
		try {
			if (editing) {
				await updateRole({ id: editing.role_id, data: payload });
			} else {
				await createRole(payload);
			}
			resetForm();
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo guardar el rol.");
		}
	}

	async function handleDelete(roleId: number) {
		setError(null);
		try {
			await deleteRole(roleId);
			if (permissionsRole?.role_id === roleId) setPermissionsRole(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo eliminar el rol.");
		}
	}

	return (
		<div className="space-y-5">
			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">
					{editing ? `Editar rol ${editing.code}` : "Nuevo rol"}
				</h2>
				<form onSubmit={handleSubmit} className="space-y-4">
					<fieldset className="space-y-4">
						<legend className="text-sm font-semibold">Identificación</legend>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div className="space-y-2">
								<Label htmlFor="role-code">Código</Label>
								<Input
									id="role-code"
									value={form.code}
									onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
									placeholder="ADM-S"
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="role-full-name">Nombre completo</Label>
								<Input
									id="role-full-name"
									value={form.full_name}
									onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
								/>
							</div>
						</div>
						<div className="space-y-2">
							<Label htmlFor="role-description">Descripción</Label>
							<Textarea
								id="role-description"
								value={form.description}
								onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
								rows={2}
							/>
						</div>
					</fieldset>

					<div className="border-border border-t" />

					<fieldset className="space-y-4">
						<legend className="text-sm font-semibold">Jerarquía y estado</legend>
						<div className="max-w-xs space-y-2">
							<Label htmlFor="role-display-order">Orden de jerarquía</Label>
							<Input
								id="role-display-order"
								type="number"
								min={0}
								value={form.display_order}
								aria-describedby="role-display-order-hint"
								onChange={(e) =>
									setForm((p) => ({
										...p,
										display_order: Number(e.target.value),
									}))
								}
							/>
							<p id="role-display-order-hint" className="text-muted-foreground text-xs">
								Menor número = mayor jerarquía (0 por defecto).
							</p>
						</div>
						<div className="flex flex-wrap gap-5">
							<Checkbox
								id="role-is-active"
								label="Activo"
								description="Visible y utilizable en el sistema."
								checked={form.is_active}
								onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
							/>
							<Checkbox
								id="role-is-assignable"
								label="Asignable"
								description="Puede asignarse a usuarios."
								checked={form.is_assignable}
								onChange={(e) => setForm((p) => ({ ...p, is_assignable: e.target.checked }))}
							/>
						</div>
					</fieldset>
					{error && (
						<p className="text-destructive text-sm" role="alert">
							{error}
						</p>
					)}
					<div className="flex gap-2">
						<Button type="submit" size="sm" disabled={createRolePending || updateRolePending}>
							{editing ? "Actualizar" : "Crear"}
						</Button>
						{editing && (
							<Button type="button" size="sm" variant="outline" onClick={resetForm}>
								Cancelar
							</Button>
						)}
					</div>
				</form>
			</Card>

			<Card className="p-5">
				<div className="mb-4 flex flex-wrap items-end gap-3">
					<div className="flex w-full flex-col gap-1.5 sm:max-w-xs">
						<Label htmlFor="role-search" className="text-muted-foreground text-xs">
							Buscar
						</Label>
						<Input
							id="role-search"
							placeholder="Código o nombre…"
							value={search}
							onChange={(e) => {
								setSearch(e.target.value);
								setPage(1);
							}}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="role-status" className="text-muted-foreground text-xs">
							Estado
						</Label>
						<Select
							id="role-status"
							className="w-40"
							value={activeFilter}
							onChange={(e) => {
								setActiveFilter(e.target.value as "" | "true" | "false");
								setPage(1);
							}}
						>
							<option value="">Todos</option>
							<option value="true">Activos</option>
							<option value="false">Inactivos</option>
						</Select>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="role-assignable" className="text-muted-foreground text-xs">
							Asignabilidad
						</Label>
						<Select
							id="role-assignable"
							className="w-44"
							value={assignableFilter}
							onChange={(e) => {
								setAssignableFilter(e.target.value as "" | "true" | "false");
								setPage(1);
							}}
						>
							<option value="">Todos</option>
							<option value="true">Asignables</option>
							<option value="false">No asignables</option>
						</Select>
					</div>
				</div>

				{isLoading && <p className="text-muted-foreground text-sm">Cargando roles…</p>}
				{isError && (
					<p className="text-destructive text-sm" role="alert">
						No se pudieron cargar los roles.
					</p>
				)}

				<div className="overflow-x-auto">
					<table className="w-full text-sm">
						<thead>
							<tr className="text-muted-foreground border-b text-left">
								<th className="pb-3">Orden</th>
								<th className="pb-3">Código</th>
								<th className="pb-3">Nombre</th>
								<th className="pb-3">Estado</th>
								<th className="pb-3">Asignable</th>
								<th className="pb-3 text-right">Acciones</th>
							</tr>
						</thead>
						<tbody>
							{roles.map((role) => (
								<tr key={role.role_id} className="border-b">
									<td className="py-3">{role.display_order}</td>
									<td className="py-3 font-mono text-xs">{role.code}</td>
									<td className="py-3">
										<div className="font-medium">{role.full_name}</div>
										{role.description && (
											<div className="text-muted-foreground text-xs">{role.description}</div>
										)}
									</td>
									<td className="py-3">
										<Badge variant={role.is_active ? "success" : "warning"}>
											{role.is_active ? "Activo" : "Inactivo"}
										</Badge>
									</td>
									<td className="py-3">{role.is_assignable ? "Sí" : "No"}</td>
									<td className="py-3 text-right">
										<div className="flex justify-end gap-2">
											<Button size="sm" variant="outline" onClick={() => setPermissionsRole(role)}>
												Permisos
											</Button>
											<Button size="sm" variant="outline" onClick={() => startEdit(role)}>
												Editar
											</Button>
											<Button
												size="sm"
												variant="destructive"
												disabled={deleteRolePending}
												onClick={() => void handleDelete(role.role_id)}
											>
												Eliminar
											</Button>
										</div>
									</td>
								</tr>
							))}
							{roles.length === 0 && !isLoading && (
								<tr>
									<td colSpan={6} className="text-muted-foreground py-8 text-center">
										No se encontraron roles
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>

				{pagination && (
					<div className="text-muted-foreground mt-4 flex items-center justify-between text-sm">
						<span>
							{pagination.count} resultados — página {pagination.current_page} de{" "}
							{Math.max(pagination.total_pages, 1)}
						</span>
						<div className="flex gap-2">
							<Button
								size="sm"
								disabled={page <= 1}
								onClick={() => setPage((p) => Math.max(1, p - 1))}
							>
								Anterior
							</Button>
							<Button
								size="sm"
								disabled={page >= pagination.total_pages}
								onClick={() => setPage((p) => p + 1)}
							>
								Siguiente
							</Button>
						</div>
					</div>
				)}
			</Card>

			{permissionsRole && (
				<RolePermissionsDialog
					key={permissionsRole.role_id}
					roleId={permissionsRole.role_id}
					roleCode={permissionsRole.code}
					roleName={permissionsRole.full_name}
					open
					onOpenChange={(open) => {
						if (!open) setPermissionsRole(null);
					}}
				/>
			)}
		</div>
	);
}
