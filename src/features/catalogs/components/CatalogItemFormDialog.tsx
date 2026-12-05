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
import { useCreateCatalogItem, useUpdateCatalogItem } from "@/hooks/use-catalogs";
import {
	catalogItemFormSchema,
	type CatalogItemFormValues,
	type CatalogItemRecord,
	type CatalogKey,
	type CatalogsActor,
	parseMetadataJson,
} from "@/lib/catalogs";
import { isDataError } from "@/lib/data";

interface CatalogItemFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	catalogo: CatalogKey;
	actor: CatalogsActor | null;
	item: CatalogItemRecord | null;
	onSuccess?: (message: string) => void;
}

function metadataToJson(metadata?: Record<string, unknown>): string {
	if (!metadata || Object.keys(metadata).length === 0) {
		return "";
	}
	return JSON.stringify(metadata, null, 2);
}

function buildDefaults(item: CatalogItemRecord | null): CatalogItemFormValues {
	return {
		codigo: item?.codigo ?? "",
		nombre: item?.nombre ?? "",
		descripcion: item?.descripcion ?? "",
		orden: item?.orden ?? 0,
		activo: item?.activo ?? true,
		metadata_json: metadataToJson(item?.metadata),
	};
}

export function CatalogItemFormDialog({
	open,
	onOpenChange,
	catalogo,
	actor,
	item,
	onSuccess,
}: CatalogItemFormDialogProps) {
	const [serverError, setServerError] = useState<string | null>(null);
	const isEdit = Boolean(item);
	const createMutation = useCreateCatalogItem(actor, catalogo);
	const updateMutation = useUpdateCatalogItem(actor, catalogo, item?.codigo ?? "");

	const form = useForm<CatalogItemFormValues>({
		resolver: zodResolver(catalogItemFormSchema),
		defaultValues: buildDefaults(item),
	});

	useEffect(() => {
		if (!open) {
			return;
		}
		form.reset(buildDefaults(item));
	}, [form, item, open]);

	const isPending = createMutation.isPending || updateMutation.isPending;

	function handleOpenChange(nextOpen: boolean) {
		if (!nextOpen) {
			setServerError(null);
		}
		onOpenChange(nextOpen);
	}

	async function onSubmit(values: CatalogItemFormValues) {
		setServerError(null);
		const parsed = catalogItemFormSchema.safeParse(values);
		if (!parsed.success) {
			return;
		}
		const data = parsed.data;
		let metadata: Record<string, unknown> | undefined;
		try {
			metadata = parseMetadataJson(data.metadata_json);
		} catch {
			form.setError("metadata_json", { message: "Los metadatos no contienen un JSON válido." });
			return;
		}

		const common = {
			nombre: data.nombre.trim(),
			descripcion: data.descripcion?.trim() || undefined,
			orden: data.orden,
			activo: data.activo,
			metadata,
		};

		try {
			if (item) {
				const updated = await updateMutation.mutateAsync(common);
				onSuccess?.(`Valor "${updated.codigo}" actualizado en el catálogo.`);
			} else {
				const created = await createMutation.mutateAsync({
					...common,
					codigo: data.codigo.trim(),
				});
				onSuccess?.(`Valor "${created.codigo}" agregado al catálogo.`);
			}
			onOpenChange(false);
		} catch (error) {
			if (isDataError(error)) {
				setServerError(error.detail);
				for (const [field, messages] of Object.entries(error.fields)) {
					if (messages[0] && field !== "_form") {
						form.setError(field as keyof CatalogItemFormValues, { message: messages[0] });
					}
				}
			} else {
				setServerError("No se pudo guardar el valor del catálogo. Inténtalo nuevamente.");
			}
		}
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="max-w-lg">
				<DialogHeader>
					<DialogTitle>
						{isEdit ? `Editar valor ${item?.codigo}` : "Nuevo valor de catálogo"}
					</DialogTitle>
					<DialogDescription>
						{isEdit
							? "Los cambios quedan registrados en la auditoría del catálogo (RN-118)."
							: "El código es único dentro del catálogo y no se puede cambiar luego."}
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
							<Label htmlFor="catalogo-codigo">Código</Label>
							<Input
								id="catalogo-codigo"
								placeholder="nuevo-valor"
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
							<Label htmlFor="catalogo-orden">Orden</Label>
							<Input
								id="catalogo-orden"
								type="number"
								min={0}
								max={9999}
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
						<Label htmlFor="catalogo-nombre">Nombre</Label>
						<Input
							id="catalogo-nombre"
							placeholder="Nombre visible del valor"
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
						<Label htmlFor="catalogo-descripcion">Descripción (opcional)</Label>
						<Textarea
							id="catalogo-descripcion"
							rows={2}
							placeholder="Aclara el significado del valor..."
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

					<div className="space-y-1.5">
						<Label htmlFor="catalogo-metadata">Metadatos (JSON opcional)</Label>
						<Textarea
							id="catalogo-metadata"
							rows={4}
							placeholder={'{"dias": 15}'}
							className="font-mono text-xs"
							disabled={isPending}
							aria-invalid={Boolean(form.formState.errors.metadata_json)}
							{...form.register("metadata_json")}
						/>
						{form.formState.errors.metadata_json ? (
							<p role="alert" className="text-destructive text-xs">
								{form.formState.errors.metadata_json.message}
							</p>
						) : (
							<p className="text-muted-foreground text-xs">
								Metadatos del contrato, por ejemplo `soporta_paginacion`, `dias` o
								`permite_cosecha`.
							</p>
						)}
					</div>

					<label className="flex items-start gap-2.5 rounded-md border p-3 text-sm">
						<input
							type="checkbox"
							className="mt-0.5 size-4 rounded border"
							disabled={isPending}
							{...form.register("activo")}
						/>
						<span>
							<span className="font-medium">Valor activo</span>
							<span className="text-muted-foreground block text-xs">
								Los valores inactivos no aparecen en formularios ni filtros.
							</span>
						</span>
					</label>

					<DialogFooter className="gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => handleOpenChange(false)}
							disabled={isPending}
						>
							Cancelar
						</Button>
						<Button type="submit" disabled={isPending}>
							{isPending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear valor"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
