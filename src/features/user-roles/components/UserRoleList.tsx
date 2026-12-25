"use client";

import { useState } from "react";

import { Badge, Button, Input, Select, Textarea } from "@/components/ui";

import { useUserRoleAssignments } from "../hooks";
import type { TemporalStatus, UserRoleAssignment } from "../types";

const TEMPORAL_STATUS_OPTIONS: { value: TemporalStatus; label: string }[] = [
	{ value: "VIGENTE", label: "Vigente" },
	{ value: "VENCIDO", label: "Vencido" },
	{ value: "INACTIVO", label: "Inactivo" },
];

function statusBadge(status: TemporalStatus) {
	const variants: Record<TemporalStatus, string> = {
		VIGENTE: "bg-success/10 text-success border-success/20",
		VENCIDO: "bg-destructive/10 text-destructive border-destructive/20",
		INACTIVO: "bg-muted text-muted-foreground border-muted",
	};
	return (
		<Badge variant="outline" className={variants[status]}>
			{status}
		</Badge>
	);
}

interface UserRoleListProps {
	onSelectProfile?: (userId: number, roleCode: string) => void;
}

export function UserRoleList({ onSelectProfile }: UserRoleListProps = {}) {
	const [search, setSearch] = useState("");
	const [temporalStatus, setTemporalStatus] = useState<TemporalStatus | "">("");
	const [ordering, setOrdering] = useState<"" | "recent" | "role_priority">("");
	const [page, setPage] = useState(1);
	const [revoking, setRevoking] = useState<UserRoleAssignment | null>(null);
	const [revokeReason, setRevokeReason] = useState("");
	const [feedback, setFeedback] = useState<string | null>(null);

	const {
		assignments,
		page: pagination,
		isLoading,
		isError,
		error,
		refetch,
		deleteAssignment,
		deleteAssignmentPending,
	} = useUserRoleAssignments({
		search: search.trim() || undefined,
		temporal_status: temporalStatus || undefined,
		ordering: ordering || undefined,
		page,
		page_size: 10,
	});

	const isLastPage = !pagination || page >= pagination.total_pages || pagination.total_pages === 0;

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
			setFeedback(err instanceof Error ? err.message : "No se pudo revocar la asignación.");
		}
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
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-1 flex-wrap items-center gap-2">
					<Input
						className="sm:max-w-xs"
						placeholder="Buscar usuario o rol…"
						value={search}
						onChange={(e) => {
							setSearch(e.target.value);
							setPage(1);
						}}
					/>
					<Select
						className="sm:w-44"
						value={temporalStatus}
						onChange={(e) => {
							setTemporalStatus(e.target.value as TemporalStatus | "");
							setPage(1);
						}}
					>
						<option value="">Todos los estados</option>
						{TEMPORAL_STATUS_OPTIONS.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</Select>
					<Select
						className="sm:w-48"
						value={ordering}
						onChange={(e) => {
							setOrdering(e.target.value as "" | "recent" | "role_priority");
							setPage(1);
						}}
					>
						<option value="">Orden por defecto</option>
						<option value="recent">Más recientes</option>
						<option value="role_priority">Prioridad de rol</option>
					</Select>
				</div>
				<Button onClick={() => void refetch()} disabled={isLoading}>
					Refrescar
				</Button>
			</div>

			{feedback && (
				<p className="text-muted-foreground text-sm" role="status">
					{feedback}
				</p>
			)}
			{isError && (
				<p className="text-destructive text-sm" role="alert">
					{error instanceof Error ? error.message : "Error al cargar asignaciones."}
				</p>
			)}

			<div className="overflow-x-auto">
				<table className="w-full text-sm">
					<thead>
						<tr className="text-muted-foreground border-b text-left">
							<th className="pb-3">Usuario</th>
							<th className="pb-3">Rol</th>
							<th className="pb-3">Asignado</th>
							<th className="pb-3">Vence</th>
							<th className="pb-3">Estado</th>
							<th className="pb-3">Válido</th>
							<th className="pb-3">Razón</th>
							<th className="pb-3 text-right">Acciones</th>
						</tr>
					</thead>
					<tbody>
						{assignments.map((a) => (
							<tr key={a.assignment_id} className="border-b align-top">
								<td className="py-3">
									<div className="font-medium">
										{`${a.user.first_name} ${a.user.last_name}`.trim() || a.user.username}
									</div>
									<div className="text-muted-foreground text-xs">
										{a.user.username} · {a.user.email}
									</div>
								</td>
								<td className="py-3">
									<div className="font-medium">{a.role.code}</div>
									<div className="text-muted-foreground text-xs">{a.role.full_name}</div>
								</td>
								<td className="py-3">{new Date(a.assigned_at).toLocaleDateString()}</td>
								<td className="py-3">
									{a.expires_at ? new Date(a.expires_at).toLocaleDateString() : "—"}
								</td>
								<td className="py-3">{statusBadge(a.temporal_status)}</td>
								<td className="py-3">{a.is_valid ? "Sí" : "No"}</td>
								<td className="max-w-xs py-3 text-xs">{a.assignment_reason}</td>
								<td className="py-3 text-right">
									<div className="flex justify-end gap-2">
										{onSelectProfile ? (
											<Button
												size="sm"
												variant="outline"
												onClick={() => onSelectProfile(a.user.user_id, a.role.code)}
											>
												Perfil
											</Button>
										) : null}
										<Button
											size="sm"
											variant="destructive"
											onClick={() => {
												setRevoking(a);
												setRevokeReason("");
											}}
											disabled={a.revoked_at !== null}
										>
											Revocar
										</Button>
									</div>
								</td>
							</tr>
						))}
						{assignments.length === 0 && (
							<tr>
								<td colSpan={8} className="text-muted-foreground py-8 text-center">
									No se encontraron asignaciones
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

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
							disabled={page === 1}
							onClick={() => setPage((p) => Math.max(1, p - 1))}
						>
							Anterior
						</Button>
						<Button size="sm" disabled={isLastPage} onClick={() => setPage((p) => p + 1)}>
							Siguiente
						</Button>
					</div>
				</div>
			)}
		</div>
	);
}
