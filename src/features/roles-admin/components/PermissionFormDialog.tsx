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

import { useCreatePermission } from "../hooks/useRolesAdmin";
import { type CreatePermissionFormValues, createPermissionSchema } from "../schemas/roles-admin";
import type { RolesAdminActor } from "../types";

interface PermissionFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	actor: RolesAdminActor | null;
	onSuccess?: (message: string) => void;
}

export function PermissionFormDialog({
	open,
	onOpenChange,
	actor,
	onSuccess,
}: PermissionFormDialogProps) {
	const [serverError, setServerError] = useState<string | null>(null);
	const createMutation = useCreatePermission(actor);

	const form = useForm<CreatePermissionFormValues>({
		resolver: zodResolver(createPermissionSchema),
		defaultValues: {
			codigo: "",
			nombre: "",
			descripcion: "",
			modulo: "M02",
		},
	});

	useEffect(() => {
		if (!open) {
			return;
		}
		form.reset({
			codigo: "",
			nombre: "",
			descripcion: "",
			modulo: "M02",
		});
	}, [form, open]);

	function handleOpenChange(nextOpen: boolean) {
		if (!nextOpen) {
			setServerError(null);
		}
		onOpenChange(nextOpen);
	}

	async function onSubmit(values: CreatePermissionFormValues) {
		setServerError(null);
		try {
			const created = await createMutation.mutateAsync({
				codigo: values.codigo.trim().toLowerCase(),
				nombre: values.nombre.trim(),
				descripcion: values.descripcion.trim(),
				modulo: values.modulo.trim().toUpperCase(),
			});
			onSuccess?.(`Permiso "${created.codigo}" registrado en el catálogo.`);
			onOpenChange(false);
		} catch (error) {
			if (isDataError(error)) {
				setServerError(error.detail);
				for (const [field, messages] of Object.entries(error.fields)) {
					if (messages[0] && field !== "_form") {
						form.setError(field as keyof CreatePermissionFormValues, { message: messages[0] });
					}
				}
			} else {
				setServerError("No se pudo registrar el permiso. Inténtalo nuevamente.");
			}
		}
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="max-w-lg">
				<DialogHeader>
					<DialogTitle>Nuevo permiso atómico</DialogTitle>
					<DialogDescription>
						Sigue el patrón <code>recurso:accion</code> en minúsculas (RNF-05). Luego podrás
						asociarlo a cualquier rol desde su matriz de permisos.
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
							<Label htmlFor="permiso-codigo">Código (recurso:accion)</Label>
							<Input
								id="permiso-codigo"
								placeholder="fuentes:exportar"
								disabled={createMutation.isPending}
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
							<Label htmlFor="permiso-modulo">Módulo</Label>
							<Input
								id="permiso-modulo"
								placeholder="M06"
								disabled={createMutation.isPending}
								aria-invalid={Boolean(form.formState.errors.modulo)}
								{...form.register("modulo")}
							/>
							{form.formState.errors.modulo && (
								<p role="alert" className="text-destructive text-xs">
									{form.formState.errors.modulo.message}
								</p>
							)}
						</div>
					</div>

					<div className="space-y-1.5">
						<Label htmlFor="permiso-nombre">Nombre legible</Label>
						<Input
							id="permiso-nombre"
							placeholder="Exportar catálogo de fuentes"
							disabled={createMutation.isPending}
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
						<Label htmlFor="permiso-descripcion">Descripción</Label>
						<Textarea
							id="permiso-descripcion"
							rows={3}
							placeholder="Describe qué acción habilita este permiso..."
							disabled={createMutation.isPending}
							aria-invalid={Boolean(form.formState.errors.descripcion)}
							{...form.register("descripcion")}
						/>
						{form.formState.errors.descripcion && (
							<p role="alert" className="text-destructive text-xs">
								{form.formState.errors.descripcion.message}
							</p>
						)}
					</div>

					<DialogFooter className="gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
							disabled={createMutation.isPending}
						>
							Cancelar
						</Button>
						<Button type="submit" disabled={createMutation.isPending}>
							{createMutation.isPending ? "Guardando..." : "Crear permiso"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
