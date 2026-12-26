"use client";

import { useState } from "react";
import Link from "next/link";

import { Badge, Button, buttonVariants, Select, Skeleton } from "@/components/ui";
import type { UserRoleTemporalStatus } from "@/types";

import { useAdminUserRoles } from "../hooks/useAdminUsers";
import { formatAdminUserDate, formatAdminUserDateTime } from "../lib/helpers";

const PAGE_SIZE = 10;

const STATUS_OPTIONS: { value: UserRoleTemporalStatus; label: string }[] = [
	{ value: "VIGENTE", label: "Vigente" },
	{ value: "VENCIDO", label: "Vencido" },
	{ value: "INACTIVO", label: "Inactivo" },
];

function temporalStatusVariant(status: UserRoleTemporalStatus) {
	switch (status) {
		case "VIGENTE":
			return "success" as const;
		case "VENCIDO":
			return "destructive" as const;
		case "INACTIVO":
			return "secondary" as const;
	}
}

interface UserRolesPanelProps {
	userId: number;
}

export function UserRolesPanel({ userId }: UserRolesPanelProps) {
	const [temporalStatus, setTemporalStatus] = useState<UserRoleTemporalStatus | "">("");
	const [page, setPage] = useState(1);

	const query = useAdminUserRoles(userId, {
		temporal_status: temporalStatus || undefined,
		page,
		page_size: PAGE_SIZE,
	});

	const assignments = query.data?.results ?? [];
	const pagination = query.data;
	const isLastPage = !pagination || page >= pagination.total_pages || pagination.total_pages === 0;

	return (
		<div className="space-y-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h2 className="text-lg font-semibold">Roles del usuario</h2>
					<p className="text-muted-foreground text-sm">
						Consulta las asignaciones y su vigencia actual.
					</p>
				</div>
				<Link
					href={`/panel/administracion/asignaciones?user_id=${userId}`}
					className={buttonVariants({ size: "sm", variant: "outline" })}
				>
					Gestionar asignaciones
				</Link>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<Select
					className="sm:w-48"
					aria-label="Filtrar roles por estado temporal"
					value={temporalStatus}
					onChange={(e) => {
						setTemporalStatus(e.target.value as UserRoleTemporalStatus | "");
						setPage(1);
					}}
				>
					<option value="">Todos los estados</option>
					{STATUS_OPTIONS.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</Select>
				<Button
					type="button"
					size="sm"
					variant="outline"
					onClick={() => void query.refetch()}
					disabled={query.isFetching}
				>
					Refrescar
				</Button>
			</div>

			{query.isLoading ? (
				<div className="space-y-2" aria-busy="true" aria-label="Cargando roles">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			) : null}

			{query.isError ? (
				<div className="space-y-2">
					<p className="text-destructive text-sm" role="alert">
						{query.error instanceof Error
							? query.error.message
							: "No se pudieron cargar los roles del usuario."}
					</p>
					<Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>
						Reintentar
					</Button>
				</div>
			) : null}

			{!query.isLoading && !query.isError ? (
				<>
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-muted-foreground border-b text-left">
									<th className="pr-4 pb-3">Rol</th>
									<th className="pr-4 pb-3">Asignado</th>
									<th className="pr-4 pb-3">Vence</th>
									<th className="pr-4 pb-3">Estado</th>
									<th className="pr-4 pb-3">Válido</th>
									<th className="pr-4 pb-3">Razón</th>
									<th className="pb-3">Revocada</th>
								</tr>
							</thead>
							<tbody>
								{assignments.map((assignment) => (
									<tr key={assignment.assignment_id} className="border-b align-top last:border-b-0">
										<td className="py-3 pr-4">
											<div className="font-mono text-xs font-semibold">{assignment.role.code}</div>
											<div className="text-muted-foreground text-xs">
												{assignment.role.full_name}
											</div>
										</td>
										<td className="py-3 pr-4">{formatAdminUserDate(assignment.assigned_at)}</td>
										<td className="py-3 pr-4">
											{assignment.expires_at
												? formatAdminUserDate(assignment.expires_at)
												: "Permanente"}
										</td>
										<td className="py-3 pr-4">
											<Badge variant={temporalStatusVariant(assignment.temporal_status)} size="sm">
												{assignment.temporal_status}
											</Badge>
										</td>
										<td className="py-3 pr-4">{assignment.is_valid ? "Sí" : "No"}</td>
										<td className="max-w-xs py-3 pr-4 text-xs">{assignment.assignment_reason}</td>
										<td className="py-3 text-xs">
											{assignment.revoked_at ? formatAdminUserDateTime(assignment.revoked_at) : "—"}
										</td>
									</tr>
								))}
								{assignments.length === 0 ? (
									<tr>
										<td colSpan={7} className="text-muted-foreground py-8 text-center">
											Este usuario no tiene asignaciones de roles.
										</td>
									</tr>
								) : null}
							</tbody>
						</table>
					</div>

					{pagination ? (
						<div className="text-muted-foreground flex items-center justify-between text-sm">
							<span>
								{pagination.count} asignaciones — página {pagination.current_page} de{" "}
								{Math.max(pagination.total_pages, 1)}
							</span>
							<div className="flex gap-2">
								<Button
									type="button"
									size="sm"
									disabled={page === 1 || query.isFetching}
									onClick={() => setPage((current) => Math.max(1, current - 1))}
								>
									Anterior
								</Button>
								<Button
									type="button"
									size="sm"
									disabled={isLastPage || query.isFetching}
									onClick={() => setPage((current) => current + 1)}
								>
									Siguiente
								</Button>
							</div>
						</div>
					) : null}
				</>
			) : null}
		</div>
	);
}
