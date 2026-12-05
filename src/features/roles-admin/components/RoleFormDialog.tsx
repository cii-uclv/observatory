"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";

import {
	Alert,
	AlertDescription,
	Button,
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

import { useCreateRole, useUpdateRole } from "../hooks/useRolesAdmin";
import {
	type CreateRoleFormValues,
	createRoleSchema,
	type UpdateRoleFormValues,
	updateRoleSchema,
} from "../schemas/roles-admin";
import type { RoleListItem, RolesAdminActor } from "../types";

interface RoleFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	actor: RolesAdminActor | null;
	role?: RoleListItem | null;
	onSuccess?: (message: string) => void;
}

export function RoleFormDialog({
	open,
	onOpenChange,
	actor,
	role = null,
	onSuccess,
}: RoleFormDialogProps) {
	const isEdit = Boolean(role);
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useCreateRole(actor);
	const updateMutation = useUpdateRole(actor, role?.codigo ?? "");
	const isPending = createMutation.isPending || updateMutation.isPending;

	const form = useForm<CreateRoleFormValues>({
		resolver: zodResolver(isEdit ? updateRoleSchema : createRoleSchema) as never,
		defaultValues: {
			codigo: role?.codigo ?? "",
			nombre: role?.nombre ?? "",
			descripcion: role?.descripcion ?? "",
			orden: role?.orden ?? 10,
			es_asignable: role ? role.es_asignable : true,
			activo: role ? role.activo : true,
		},
	});

	useEffect(() => {
		if (!open) {
			return;
		}
		form.reset({
			codigo: role?.codigo ?? "",
			nombre: role?.nombre ?? "",
			descripcion: role?.descripcion ?? "",
			orden: role?.orden ?? 10,
			es_asignable: role ? role.es_asignable : true,
			activo: role ? role.activo : true,
		});
	}, [form, open, role]);

	function handleOpenChange(nextOpen: boolean) {
		if (!nextOpen) {
			setServerError(null);
		}
		onOpenChange(nextOpen);
	}

	async function onSubmit(values: CreateRoleFormValues) {
		setServerError(null);

		try {
			if (isEdit && role) {
				const updateValues: UpdateRoleFormValues = {
					nombre: values.nombre,
					descripcion: values.descripcion,
					orden: Number(values.orden),
					es_asignable: role.es_sistema ? false : Boolean(values.es_asignable),
					activo: role.codigo === "ADM-S" ? true : Boolean(values.activo),
				};
				await updateMutation.mutateAsync({
					...updateValues,
					orden: Number(updateValues.orden),
				});
				onSuccess?.(`Rol ${role.codigo} actualizado correctamente.`);
			} else {
				const created = await createMutation.mutateAsync({
					codigo: values.codigo.trim().toUpperCase(),
					nombre: values.nombre.trim(),
					descripcion: values.descripcion.trim(),
					orden: Number(values.orden),
					es_asignable: Boolean(values.es_asignable),
					activo: values.activo ?? true,
				});
				onSuccess?.(`Rol ${created.codigo} creado correctamente.`);
			}
			onOpenChange(false);
		} catch (error) {
			if (isDataError(error)) {
				setServerError(error.detail);
				for (const [field, messages] of Object.entries(error.fields)) {
					if (messages[0] && field !== "_form") {
						form.setError(field as keyof CreateRoleFormValues, { message: messages[0] });
					}
				}
			} else {
				setServerError("No se pudo guardar el rol. Inténtalo nuevamente.");
			}
		}
	}

	const isSystemRole = Boolean(role?.es_sistema);
	const isAdminRole = role?.codigo === "ADM-S";

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="max-w-lg">
				<DialogHeader>
					<DialogTitle>{isEdit ? `Editar rol ${role?.codigo}` : "Nuevo rol"}</DialogTitle>
					<DialogDescription>
						{isEdit
							? "Modifica los metadatos del rol. Los cambios quedan registrados en auditoría."
							: "Define un nuevo rol en el catálogo. El código es único y no se puede cambiar luego."}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
					{serverError && (
						<Alert variant="destructive" icon={<AlertCircle className="size-4" />}>
							<AlertDescription>{serverError}</AlertDescription>
						</Alert>
					)}

					<div className="grid gap-4 sm:grid-cols-2">
						<div className="space-y-1.5">
							<Label htmlFor="role-codigo">Código</Label>
							<Input
								id="role-codigo"
								placeholder="AUD-I"
								disabled={isEdit || isPending}
								aria-invalid={Boolean(form.formState.errors.codigo)}
								{...form.register("codigo")}
							/>
							{form.formState.errors.codigo && (
								<p role="alert" className="text-destructive text-xs">
									{form.formState.errors.codigo.message}
								</p>
							)}
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="role-orden">Orden</Label>
							<Input
								id="role-orden"
								type="number"
								min={1}
								max={999}
								disabled={isPending}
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
						<Label htmlFor="role-nombre">Nombre completo</Label>
						<Input
							id="role-nombre"
							placeholder="Auditor Interno"
							disabled={isPending}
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
						<Label htmlFor="role-descripcion">Descripción</Label>
						<Textarea
							id="role-descripcion"
							rows={3}
							placeholder="Describe las responsabilidades principales del rol..."
							disabled={isPending}
							aria-invalid={Boolean(form.formState.errors.descripcion)}
							{...form.register("descripcion")}
						/>
						{form.formState.errors.descripcion && (
							<p role="alert" className="text-destructive text-xs">
								{form.formState.errors.descripcion.message}
							</p>
						)}
					</div>

					<div className="space-y-2 rounded-md border p-3">
						<label className="flex items-start gap-2.5 text-sm">
							<input
								type="checkbox"
								className="mt-0.5 size-4 rounded border"
								disabled={isSystemRole || isPending}
								{...form.register("es_asignable")}
							/>
							<span>
								<span className="font-medium">Rol asignable a usuarios</span>
								<span className="text-muted-foreground block text-xs">
									{isSystemRole
										? "Los roles de sistema (USR-P, SIS-O) nunca son asignables (RN-05)."
										: "Solo los roles asignables aparecen en los selectores de asignación (RN-04)."}
								</span>
							</span>
						</label>

						<label className="flex items-start gap-2.5 text-sm">
							<input
								type="checkbox"
								className="mt-0.5 size-4 rounded border"
								disabled={isSystemRole || isAdminRole || isPending}
								{...form.register("activo")}
							/>
							<span>
								<span className="font-medium">Rol activo</span>
								<span className="text-muted-foreground block text-xs">
									{isAdminRole
										? "ADM-S permanece siempre activo para evitar bloqueo administrativo."
										: "Un rol inactivo no concede permisos ni puede asignarse."}
								</span>
							</span>
						</label>
					</div>

					<DialogFooter className="gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
							disabled={isPending}
						>
							Cancelar
						</Button>
						<Button type="submit" disabled={isPending}>
							{isPending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear rol"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
