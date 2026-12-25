"use client";

import { useState } from "react";

import { Button, Card, Input, Textarea } from "@/components/ui";

import { usePermisos } from "../hooks";
import type { BackendPermiso } from "../types";

const PAGE_SIZE = 10;

export function PermisosManager() {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [editing, setEditing] = useState<BackendPermiso | null>(null);
	const [code, setCode] = useState("");
	const [description, setDescription] = useState("");
	const [error, setError] = useState<string | null>(null);

	const {
		permisos,
		page: pagination,
		isLoading,
		isError,
		createPermiso,
		createPermisoPending,
		updatePermiso,
		updatePermisoPending,
		deletePermiso,
		deletePermisoPending,
	} = usePermisos({ search: search.trim() || undefined, page, page_size: PAGE_SIZE });

	function resetForm() {
		setEditing(null);
		setCode("");
		setDescription("");
		setError(null);
	}

	function startEdit(permiso: BackendPermiso) {
		setEditing(permiso);
		setCode(permiso.code);
		setDescription(permiso.description ?? "");
		setError(null);
	}

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError(null);
		const trimmedCode = code.trim();
		if (!/^[a-z_]+:[a-z_]+$/.test(trimmedCode)) {
			setError("El código debe tener formato modulo:accion en minúsculas.");
			return;
		}
		try {
			if (editing) {
				await updatePermiso({
					id: editing.permission_id,
					data: { code: trimmedCode, description: description.trim() || null },
				});
			} else {
				await createPermiso({
					code: trimmedCode,
					description: description.trim() || null,
				});
			}
			resetForm();
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo guardar el permiso.");
		}
	}

	async function handleDelete(id: number) {
		setError(null);
		try {
			await deletePermiso(id);
		} catch (err) {
			setError(err instanceof Error ? err.message : "No se pudo eliminar el permiso.");
		}
	}

	return (
		<div className="space-y-5">
			<Card className="p-5">
				<h2 className="mb-4 text-lg font-semibold">
					{editing ? `Editar permiso #${editing.permission_id}` : "Nuevo permiso"}
				</h2>
				<form onSubmit={handleSubmit} className="space-y-3">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<div>
							<label className="mb-2 block text-sm font-medium">Código</label>
							<Input
								value={code}
								onChange={(e) => setCode(e.target.value)}
								placeholder="usuario:crear"
							/>
						</div>
						<div>
							<label className="mb-2 block text-sm font-medium">Descripción</label>
							<Textarea
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								rows={1}
							/>
						</div>
					</div>
					{error && (
						<p className="text-destructive text-sm" role="alert">
							{error}
						</p>
					)}
					<div className="flex gap-2">
						<Button type="submit" size="sm" disabled={createPermisoPending || updatePermisoPending}>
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
				<div className="mb-4 flex items-center gap-2">
					<Input
						className="max-w-sm"
						placeholder="Buscar por código o descripción…"
						value={search}
						onChange={(e) => {
							setSearch(e.target.value);
							setPage(1);
						}}
					/>
				</div>

				{isLoading && <p className="text-muted-foreground text-sm">Cargando permisos…</p>}
				{isError && (
					<p className="text-destructive text-sm" role="alert">
						No se pudieron cargar los permisos.
					</p>
				)}

				<div className="overflow-x-auto">
					<table className="w-full text-sm">
						<thead>
							<tr className="text-muted-foreground border-b text-left">
								<th className="pb-3">ID</th>
								<th className="pb-3">Código</th>
								<th className="pb-3">Descripción</th>
								<th className="pb-3 text-right">Acciones</th>
							</tr>
						</thead>
						<tbody>
							{permisos.map((permiso) => (
								<tr key={permiso.permission_id} className="border-b">
									<td className="py-3">{permiso.permission_id}</td>
									<td className="py-3 font-mono text-xs">{permiso.code}</td>
									<td className="py-3">{permiso.description || "—"}</td>
									<td className="py-3 text-right">
										<div className="flex justify-end gap-2">
											<Button size="sm" variant="outline" onClick={() => startEdit(permiso)}>
												Editar
											</Button>
											<Button
												size="sm"
												variant="destructive"
												disabled={deletePermisoPending}
												onClick={() => void handleDelete(permiso.permission_id)}
											>
												Eliminar
											</Button>
										</div>
									</td>
								</tr>
							))}
							{permisos.length === 0 && !isLoading && (
								<tr>
									<td colSpan={4} className="text-muted-foreground py-8 text-center">
										No se encontraron permisos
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
		</div>
	);
}
