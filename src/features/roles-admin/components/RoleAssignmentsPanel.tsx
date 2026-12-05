"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Info, UserMinus, UserPlus, Users } from "lucide-react";

import {
	Alert,
	AlertDescription,
	Badge,
	Button,
	Card,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Input,
	Label,
	Textarea,
} from "@/components/ui";
import { isDataError } from "@/lib/data";

import {
	useAssignableUsers,
	useAssignRole,
	useRevokeRole,
	useRolesList,
} from "../hooks/useRolesAdmin";
import {
	type AssignRoleFormValues,
	assignRoleSchema,
	type RevokeRoleFormValues,
	revokeRoleSchema,
} from "../schemas/roles-admin";
import type { RoleDetail, RolesAdminActor, UsuarioRolDetalle } from "../types";

interface RoleAssignmentsPanelProps {
	role: RoleDetail;
	actor: RolesAdminActor | null;
	canWrite: boolean;
}

function formatDate(iso: string | null): string {
	if (!iso) {
		return "—";
	}
	return iso.slice(0, 10);
}

export function RoleAssignmentsPanel({ role, actor, canWrite }: RoleAssignmentsPanelProps) {
	const [statusFilter, setStatusFilter] = useState<"all" | "activas" | "historico">("all");
	const [assignDialogOpen, setAssignDialogOpen] = useState(false);
	const [revokingAssignment, setRevokingAssignment] = useState<UsuarioRolDetalle | null>(null);
	const [assignServerError, setAssignServerError] = useState<string | null>(null);
	const [revokeServerError, setRevokeServerError] = useState<string | null>(null);
	const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
		null
	);

	const usersQuery = useAssignableUsers(actor);
	const rolesQuery = useRolesList(actor, { page: 1, page_size: 100 });
	const assignMutation = useAssignRole(actor);
	const revokeMutation = useRevokeRole(actor);

	const assignForm = useForm<AssignRoleFormValues>({
		resolver: zodResolver(assignRoleSchema) as never,
		defaultValues: {
			usuario_id: 0,
			rol_codigo: role.codigo,
			fecha_vencimiento: "",
			motivo_asignacion: "",
			es_suplencia: false,
			rol_suplido_codigo: "",
		},
	});

	const revokeForm = useForm<RevokeRoleFormValues>({
		resolver: zodResolver(revokeRoleSchema),
		defaultValues: {
			motivo_revocacion: "",
		},
	});

	const isSuplencia = useWatch({
		control: assignForm.control,
		name: "es_suplencia",
	});

	const activeCount = useMemo(
		() => role.asignaciones.filter((item) => item.activo).length,
		[role.asignaciones]
	);
	const historicalCount = role.asignaciones.length - activeCount;

	const visibleAssignments = useMemo(() => {
		if (statusFilter === "activas") {
			return role.asignaciones.filter((item) => item.activo);
		}
		if (statusFilter === "historico") {
			return role.asignaciones.filter((item) => !item.activo);
		}
		return role.asignaciones;
	}, [role.asignaciones, statusFilter]);

	const assignableUsers = usersQuery.data ?? [];
	const suplenciaRoles = (rolesQuery.data?.results ?? []).filter((item) => item.es_asignable);
	const canAssign = canWrite && role.es_asignable && role.activo;

	function openAssignDialog() {
		setAssignServerError(null);
		assignForm.reset({
			usuario_id: assignableUsers[0]?.usuario_id ?? 0,
			rol_codigo: role.codigo,
			fecha_vencimiento: "",
			motivo_asignacion: "",
			es_suplencia: false,
			rol_suplido_codigo: role.codigo,
		});
		setAssignDialogOpen(true);
	}

	function openRevokeDialog(assignment: UsuarioRolDetalle) {
		setRevokeServerError(null);
		revokeForm.reset({ motivo_revocacion: "" });
		setRevokingAssignment(assignment);
	}

	async function handleAssignSubmit(values: AssignRoleFormValues) {
		setAssignServerError(null);
		try {
			const created = await assignMutation.mutateAsync({
				usuario_id: Number(values.usuario_id),
				rol_codigo: role.codigo,
				fecha_vencimiento: values.fecha_vencimiento || null,
				motivo_asignacion: values.motivo_asignacion.trim(),
				es_suplencia: Boolean(values.es_suplencia),
				rol_suplido_codigo: values.es_suplencia ? values.rol_suplido_codigo || null : null,
			});
			setAssignDialogOpen(false);
			setFeedback({
				type: "success",
				message: `Rol ${role.codigo} asignado a ${created.usuario_nombre} (${created.usuario_rol_id}).`,
			});
		} catch (error) {
			if (isDataError(error)) {
				setAssignServerError(error.detail);
				for (const [field, messages] of Object.entries(error.fields)) {
					if (messages[0] && field !== "_form") {
						assignForm.setError(field as keyof AssignRoleFormValues, { message: messages[0] });
					}
				}
			} else {
				setAssignServerError("No se pudo registrar la asignación de rol.");
			}
		}
	}

	async function handleRevokeSubmit(values: RevokeRoleFormValues) {
		if (!revokingAssignment) {
			return;
		}
		setRevokeServerError(null);
		try {
			const revoked = await revokeMutation.mutateAsync({
				usuario_rol_id: revokingAssignment.usuario_rol_id,
				payload: { motivo_revocacion: values.motivo_revocacion.trim() },
			});
			setRevokingAssignment(null);
			setFeedback({
				type: "success",
				message: `Asignación ${revoked.usuario_rol_id} de ${revoked.usuario_nombre} revocada. El histórico se conserva intacto (RN-03).`,
			});
		} catch (error) {
			if (isDataError(error)) {
				setRevokeServerError(error.detail);
			} else {
				setRevokeServerError("No se pudo revocar la asignación.");
			}
		}
	}

	return (
		<div className="space-y-4">
			{feedback && (
				<Alert
					variant={feedback.type === "success" ? "success" : "destructive"}
					icon={
						feedback.type === "success" ? (
							<CheckCircle2 className="size-4" />
						) : (
							<AlertCircle className="size-4" />
						)
					}
				>
					<AlertDescription>{feedback.message}</AlertDescription>
				</Alert>
			)}

			{!role.es_asignable && (
				<Alert variant="info" icon={<Info className="size-4" />}>
					<AlertDescription>
						Este rol está marcado como <strong>no asignable</strong> (RN-04/RN-05). No admite nuevas
						asignaciones manuales en <code>usuario_rol</code>.
					</AlertDescription>
				</Alert>
			)}

			{role.es_asignable && !role.activo && (
				<Alert variant="warning" icon={<Info className="size-4" />}>
					<AlertDescription>
						El rol está inactivo. Actívalo desde la pestaña Datos para poder asignarlo a usuarios.
					</AlertDescription>
				</Alert>
			)}

			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						size="sm"
						variant={statusFilter === "all" ? "default" : "outline"}
						onClick={() => setStatusFilter("all")}
					>
						Todas ({role.asignaciones.length})
					</Button>
					<Button
						type="button"
						size="sm"
						variant={statusFilter === "activas" ? "default" : "outline"}
						onClick={() => setStatusFilter("activas")}
					>
						Activas ({activeCount})
					</Button>
					<Button
						type="button"
						size="sm"
						variant={statusFilter === "historico" ? "default" : "outline"}
						onClick={() => setStatusFilter("historico")}
					>
						Histórico ({historicalCount})
					</Button>
				</div>

				{canAssign && (
					<Button type="button" onClick={openAssignDialog}>
						<UserPlus className="mr-2 size-4" aria-hidden="true" />
						Asignar usuario
					</Button>
				)}
			</div>

			{visibleAssignments.length === 0 ? (
				<Card className="flex flex-col items-center justify-center py-10 text-center">
					<Users className="text-muted-foreground mb-2 size-9" aria-hidden="true" />
					<p className="font-medium">No hay asignaciones en esta vista</p>
					<p className="text-muted-foreground mt-1 text-xs">
						Las revocaciones se conservan en el histórico y nunca se eliminan (RN-03).
					</p>
				</Card>
			) : (
				<Card padding="none">
					<div className="overflow-x-auto">
						<table className="w-full text-left text-sm">
							<thead className="bg-muted/50 border-b text-xs uppercase">
								<tr>
									<th className="px-4 py-3 font-semibold">Usuario</th>
									<th className="px-4 py-3 font-semibold">Estado</th>
									<th className="px-4 py-3 font-semibold">Vigencia</th>
									<th className="px-4 py-3 font-semibold">Motivo y trazabilidad</th>
									{canWrite && <th className="px-4 py-3 text-right font-semibold">Acciones</th>}
								</tr>
							</thead>
							<tbody className="divide-y">
								{visibleAssignments.map((assignment) => (
									<tr
										key={assignment.usuario_rol_id}
										className="hover:bg-muted/20 transition-colors"
									>
										<td className="px-4 py-3">
											<p className="font-medium">{assignment.usuario_nombre}</p>
											<p className="text-muted-foreground text-xs">
												@{assignment.nombre_usuario} · {assignment.correo_electronico}
											</p>
											<span className="text-muted-foreground font-mono text-[11px]">
												{assignment.usuario_rol_id}
											</span>
										</td>
										<td className="px-4 py-3">
											<div className="flex flex-wrap gap-1.5">
												{assignment.activo ? (
													<Badge variant="success">Activa</Badge>
												) : (
													<Badge variant="secondary">Revocada</Badge>
												)}
												{assignment.es_suplencia && (
													<Badge variant="warning">
														Suplencia
														{assignment.rol_suplido_codigo
															? ` (${assignment.rol_suplido_codigo})`
															: ""}
													</Badge>
												)}
											</div>
										</td>
										<td className="px-4 py-3 text-xs">
											<p>Alta: {formatDate(assignment.fecha_asignacion)}</p>
											<p className="text-muted-foreground">
												Vence: {formatDate(assignment.fecha_vencimiento)}
											</p>
											{!assignment.activo && (
												<p className="text-destructive">
													Revocada: {formatDate(assignment.fecha_revocacion)}
												</p>
											)}
										</td>
										<td className="px-4 py-3 text-xs">
											<p>{assignment.motivo_asignacion}</p>
											{assignment.asignado_por_nombre && (
												<p className="text-muted-foreground">
													Asignado por: {assignment.asignado_por_nombre}
												</p>
											)}
											{assignment.motivo_revocacion && (
												<p className="text-destructive mt-1">
													Motivo revocación: {assignment.motivo_revocacion}
													{assignment.revocado_por_nombre
														? ` (${assignment.revocado_por_nombre})`
														: ""}
												</p>
											)}
										</td>
										{canWrite && (
											<td className="px-4 py-3 text-right">
												{assignment.activo ? (
													<Button
														type="button"
														variant="outline"
														size="sm"
														onClick={() => openRevokeDialog(assignment)}
													>
														<UserMinus className="mr-1.5 size-3.5" aria-hidden="true" />
														Revocar
													</Button>
												) : (
													<span className="text-muted-foreground text-xs">Histórico</span>
												)}
											</td>
										)}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</Card>
			)}

			<Dialog
				open={assignDialogOpen}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						setAssignServerError(null);
					}
					setAssignDialogOpen(nextOpen);
				}}
			>
				<DialogContent className="max-w-lg">
					<DialogHeader>
						<DialogTitle>Asignar rol {role.codigo}</DialogTitle>
						<DialogDescription>
							Asigna este rol a un usuario activo. No se permiten dos asignaciones activas del mismo
							rol para el mismo usuario (RN-02).
						</DialogDescription>
					</DialogHeader>

					<form
						onSubmit={assignForm.handleSubmit(handleAssignSubmit)}
						className="mt-4 space-y-4"
						noValidate
					>
						{assignServerError && (
							<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
								<AlertDescription>{assignServerError}</AlertDescription>
							</Alert>
						)}

						<div className="space-y-1.5">
							<Label htmlFor="assign-usuario">Usuario</Label>
							<select
								id="assign-usuario"
								className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
								disabled={assignMutation.isPending}
								{...assignForm.register("usuario_id")}
							>
								<option value={0}>Selecciona un usuario...</option>
								{assignableUsers.map((user) => (
									<option key={user.usuario_id} value={user.usuario_id}>
										{user.nombres} {user.apellidos} (@{user.nombre_usuario})
									</option>
								))}
							</select>
							{assignForm.formState.errors.usuario_id && (
								<p role="alert" className="text-destructive text-xs">
									{assignForm.formState.errors.usuario_id.message}
								</p>
							)}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="assign-vencimiento">Fecha de vencimiento (opcional)</Label>
							<Input
								id="assign-vencimiento"
								type="date"
								disabled={assignMutation.isPending}
								{...assignForm.register("fecha_vencimiento")}
							/>
							{assignForm.formState.errors.fecha_vencimiento && (
								<p role="alert" className="text-destructive text-xs">
									{assignForm.formState.errors.fecha_vencimiento.message}
								</p>
							)}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="assign-motivo">Motivo de la asignación</Label>
							<Textarea
								id="assign-motivo"
								rows={3}
								placeholder="Justifica por qué se asigna este rol..."
								disabled={assignMutation.isPending}
								{...assignForm.register("motivo_asignacion")}
							/>
							{assignForm.formState.errors.motivo_asignacion && (
								<p role="alert" className="text-destructive text-xs">
									{assignForm.formState.errors.motivo_asignacion.message}
								</p>
							)}
						</div>

						<div className="space-y-3 rounded-md border p-3">
							<label className="flex items-start gap-2.5 text-sm">
								<input
									type="checkbox"
									className="mt-0.5 size-4 rounded border"
									disabled={assignMutation.isPending}
									{...assignForm.register("es_suplencia")}
								/>
								<span>
									<span className="font-medium">Registrar como suplencia temporal (RN-08)</span>
									<span className="text-muted-foreground block text-xs">
										Permite atender temporalmente las tareas de un titular ausente.
									</span>
								</span>
							</label>

							{isSuplencia && (
								<div className="space-y-1.5">
									<Label htmlFor="assign-rol-suplido">Rol suplido</Label>
									<select
										id="assign-rol-suplido"
										className="border-input bg-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
										disabled={assignMutation.isPending}
										{...assignForm.register("rol_suplido_codigo")}
									>
										<option value="">Selecciona el rol suplido...</option>
										{suplenciaRoles.map((item) => (
											<option key={item.codigo} value={item.codigo}>
												{item.codigo} — {item.nombre}
											</option>
										))}
									</select>
									{assignForm.formState.errors.rol_suplido_codigo && (
										<p role="alert" className="text-destructive text-xs">
											{assignForm.formState.errors.rol_suplido_codigo.message}
										</p>
									)}
								</div>
							)}
						</div>

						<DialogFooter className="gap-2 pt-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => setAssignDialogOpen(false)}
								disabled={assignMutation.isPending}
							>
								Cancelar
							</Button>
							<Button type="submit" disabled={assignMutation.isPending}>
								{assignMutation.isPending ? "Asignando..." : "Confirmar asignación"}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog
				open={Boolean(revokingAssignment)}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						setRevokeServerError(null);
						setRevokingAssignment(null);
					}
				}}
			>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Revocar rol {role.codigo}</DialogTitle>
						<DialogDescription>
							Vas a revocar el rol <strong>{role.codigo}</strong> a{" "}
							<strong>{revokingAssignment?.usuario_nombre}</strong>. La asignación pasará a estado
							inactivo y se conservará en el histórico (RN-03).
						</DialogDescription>
					</DialogHeader>

					<form
						onSubmit={revokeForm.handleSubmit(handleRevokeSubmit)}
						className="mt-4 space-y-4"
						noValidate
					>
						{revokeServerError && (
							<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
								<AlertDescription>{revokeServerError}</AlertDescription>
							</Alert>
						)}

						<div className="space-y-1.5">
							<Label htmlFor="revoke-motivo">Motivo de la revocación</Label>
							<Textarea
								id="revoke-motivo"
								rows={3}
								placeholder="Indica el motivo por el cual se revoca este rol..."
								disabled={revokeMutation.isPending}
								{...revokeForm.register("motivo_revocacion")}
							/>
							{revokeForm.formState.errors.motivo_revocacion && (
								<p role="alert" className="text-destructive text-xs">
									{revokeForm.formState.errors.motivo_revocacion.message}
								</p>
							)}
						</div>

						<DialogFooter className="gap-2 pt-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => setRevokingAssignment(null)}
								disabled={revokeMutation.isPending}
							>
								Cancelar
							</Button>
							<Button type="submit" variant="destructive" disabled={revokeMutation.isPending}>
								{revokeMutation.isPending ? "Revocando..." : "Revocar rol"}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	);
}
