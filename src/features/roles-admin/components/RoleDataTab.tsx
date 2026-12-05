"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";

import { Alert, AlertDescription, Button, Card, Input, Label, Textarea } from "@/components/ui";
import { isDataError } from "@/lib/data";

import { useUpdateRole } from "../hooks/useRolesAdmin";
import { type UpdateRoleFormValues, updateRoleSchema } from "../schemas/roles-admin";
import type { RoleDetail, RolesAdminActor } from "../types";

interface RoleDataTabProps {
	role: RoleDetail;
	actor: RolesAdminActor | null;
	canWrite: boolean;
}

export function RoleDataTab({ role, actor, canWrite }: RoleDataTabProps) {
	const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
		null
	);
	const updateMutation = useUpdateRole(actor, role.codigo);

	const form = useForm<UpdateRoleFormValues>({
		resolver: zodResolver(updateRoleSchema) as never,
		values: {
			nombre: role.nombre,
			descripcion: role.descripcion,
			orden: role.orden,
			es_asignable: role.es_asignable,
			activo: role.activo,
		},
	});

	const isDirty = form.formState.isDirty;

	useEffect(() => {
		if (!isDirty) {
			return;
		}
		function handleBeforeUnload(event: BeforeUnloadEvent) {
			event.preventDefault();
			event.returnValue = "";
		}
		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
		};
	}, [isDirty]);

	async function onSubmit(values: UpdateRoleFormValues) {
		if (!canWrite) {
			return;
		}
		setFeedback(null);
		try {
			const updated = await updateMutation.mutateAsync({
				nombre: values.nombre.trim(),
				descripcion: values.descripcion.trim(),
				orden: Number(values.orden),
				es_asignable: role.es_sistema ? false : Boolean(values.es_asignable),
				activo: role.codigo === "ADM-S" ? true : Boolean(values.activo),
			});
			form.reset({
				nombre: updated.nombre,
				descripcion: updated.descripcion,
				orden: updated.orden,
				es_asignable: updated.es_asignable,
				activo: updated.activo,
			});
			setFeedback({
				type: "success",
				message: `Datos del rol ${updated.codigo} guardados y registrados en auditoría.`,
			});
		} catch (error) {
			if (isDataError(error)) {
				setFeedback({ type: "error", message: error.detail });
				for (const [field, messages] of Object.entries(error.fields)) {
					if (messages[0] && field !== "_form") {
						form.setError(field as keyof UpdateRoleFormValues, { message: messages[0] });
					}
				}
			} else {
				setFeedback({
					type: "error",
					message: "No se pudieron guardar los cambios del rol.",
				});
			}
		}
	}

	const isSystemRole = role.es_sistema;
	const isAdminRole = role.codigo === "ADM-S";
	const disabled = !canWrite || updateMutation.isPending;

	return (
		<Card>
			<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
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

				{isDirty && canWrite && (
					<Alert variant="warning" icon={<AlertTriangle className="size-4" />}>
						<AlertDescription>
							Tienes cambios sin guardar en los datos de este rol.
						</AlertDescription>
					</Alert>
				)}

				<div className="grid gap-4 sm:grid-cols-2">
					<div className="space-y-1.5">
						<Label htmlFor="detail-role-codigo">Código</Label>
						<Input id="detail-role-codigo" value={role.codigo} disabled readOnly />
						<p className="text-muted-foreground text-xs">
							El código es inmutable una vez registrado.
						</p>
					</div>

					<div className="space-y-1.5">
						<Label htmlFor="detail-role-orden">Orden en catálogo</Label>
						<Input
							id="detail-role-orden"
							type="number"
							min={1}
							max={999}
							disabled={disabled}
							aria-invalid={Boolean(form.formState.errors.orden)}
							{...form.register("orden")}
						/>
						{form.formState.errors.orden && (
							<p role="alert" className="text-destructive text-xs">
								{form.formState.errors.orden.message}
							</p>
						)}
					</div>
				</div>

				<div className="space-y-1.5">
					<Label htmlFor="detail-role-nombre">Nombre completo</Label>
					<Input
						id="detail-role-nombre"
						disabled={disabled}
						aria-invalid={Boolean(form.formState.errors.nombre)}
						{...form.register("nombre")}
					/>
					{form.formState.errors.nombre && (
						<p role="alert" className="text-destructive text-xs">
							{form.formState.errors.nombre.message}
						</p>
					)}
				</div>

				<div className="space-y-1.5">
					<Label htmlFor="detail-role-descripcion">Descripción</Label>
					<Textarea
						id="detail-role-descripcion"
						rows={3}
						disabled={disabled}
						aria-invalid={Boolean(form.formState.errors.descripcion)}
						{...form.register("descripcion")}
					/>
					{form.formState.errors.descripcion && (
						<p role="alert" className="text-destructive text-xs">
							{form.formState.errors.descripcion.message}
						</p>
					)}
				</div>

				<div className="space-y-3 rounded-md border p-4">
					<label className="flex items-start gap-2.5 text-sm">
						<input
							type="checkbox"
							className="mt-0.5 size-4 rounded border"
							disabled={disabled || isSystemRole}
							{...form.register("es_asignable")}
						/>
						<span>
							<span className="font-medium">Rol asignable a usuarios</span>
							<span className="text-muted-foreground block text-xs">
								{isSystemRole
									? "Los roles de sistema (USR-P, SIS-O) no son asignables (RN-05)."
									: "Permite asignar este rol a usuarios en la pestaña Usuarios (RN-04)."}
							</span>
						</span>
					</label>

					<label className="flex items-start gap-2.5 text-sm">
						<input
							type="checkbox"
							className="mt-0.5 size-4 rounded border"
							disabled={disabled || isSystemRole || isAdminRole}
							{...form.register("activo")}
						/>
						<span>
							<span className="font-medium">Rol activo</span>
							<span className="text-muted-foreground block text-xs">
								{isAdminRole
									? "ADM-S permanece siempre activo para evitar bloqueo administrativo."
									: isSystemRole
										? "Los roles de sistema permanecen activos."
										: "Desactivar un rol suspende sus permisos en la navegación simulada."}
							</span>
						</span>
					</label>
				</div>

				{canWrite && (
					<div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
						<Button
							type="button"
							variant="outline"
							disabled={!isDirty || updateMutation.isPending}
							onClick={() => {
								setFeedback(null);
								form.reset({
									nombre: role.nombre,
									descripcion: role.descripcion,
									orden: role.orden,
									es_asignable: role.es_asignable,
									activo: role.activo,
								});
							}}
						>
							Descartar
						</Button>
						<Button type="submit" disabled={!isDirty || updateMutation.isPending}>
							{updateMutation.isPending ? "Guardando..." : "Guardar cambios"}
						</Button>
					</div>
				)}
			</form>
		</Card>
	);
}
