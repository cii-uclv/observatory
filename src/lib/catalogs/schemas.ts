import { z } from "zod";

/**
 * Catalog item codes vary by collection: lower snake_case for source types,
 * uppercase state codes, and slugs with hyphens for thematic axes. The shared
 * rule keeps them URL-safe and comparable while preserving each domain's case.
 */
export const CATALOG_ITEM_CODE_REGEX = /^[A-Za-z0-9][A-Za-z0-9_-]{1,79}$/;

const metadataSchema = z.record(z.string(), z.unknown());

export const createCatalogItemSchema = z.object({
	codigo: z
		.string()
		.trim()
		.regex(
			CATALOG_ITEM_CODE_REGEX,
			"El código debe tener entre 2 y 80 caracteres alfanuméricos, guion o guion bajo."
		),
	nombre: z
		.string()
		.trim()
		.min(2, "El nombre debe tener al menos 2 caracteres.")
		.max(120, "El nombre no puede superar 120 caracteres."),
	descripcion: z
		.string()
		.trim()
		.max(300, "La descripción no puede superar 300 caracteres.")
		.optional(),
	orden: z.coerce
		.number()
		.int("El orden debe ser un número entero.")
		.min(0, "El orden mínimo es 0.")
		.max(9999, "El orden máximo es 9999.")
		.optional(),
	activo: z.boolean().optional(),
	metadata: metadataSchema.optional(),
});

export const updateCatalogItemSchema = z.object({
	nombre: z
		.string()
		.trim()
		.min(2, "El nombre debe tener al menos 2 caracteres.")
		.max(120, "El nombre no puede superar 120 caracteres."),
	descripcion: z
		.string()
		.trim()
		.max(300, "La descripción no puede superar 300 caracteres.")
		.optional(),
	orden: z.coerce
		.number()
		.int("El orden debe ser un número entero.")
		.min(0, "El orden mínimo es 0.")
		.max(9999, "El orden máximo es 9999.")
		.optional(),
	activo: z.boolean(),
	metadata: metadataSchema.optional(),
});

/**
 * Form-level schema shared by the catalog item dialog. `metadata_json` is a
 * free-form JSON object validated before it reaches the repository.
 */
export const catalogItemFormSchema = z
	.object({
		codigo: z
			.string()
			.trim()
			.regex(
				CATALOG_ITEM_CODE_REGEX,
				"El código debe tener entre 2 y 80 caracteres alfanuméricos, guion o guion bajo."
			),
		nombre: z
			.string()
			.trim()
			.min(2, "El nombre debe tener al menos 2 caracteres.")
			.max(120, "El nombre no puede superar 120 caracteres."),
		descripcion: z
			.string()
			.trim()
			.max(300, "La descripción no puede superar 300 caracteres.")
			.optional(),
		orden: z.coerce
			.number()
			.int("El orden debe ser un número entero.")
			.min(0, "El orden mínimo es 0.")
			.max(9999, "El orden máximo es 9999.")
			.optional(),
		activo: z.boolean(),
		metadata_json: z.string().trim().max(4000, "Los metadatos superan el tamaño permitido."),
	})
	.superRefine((data, ctx) => {
		if (!data.metadata_json) {
			return;
		}

		try {
			const parsed = JSON.parse(data.metadata_json) as unknown;
			if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["metadata_json"],
					message: 'Los metadatos deben ser un objeto JSON (por ejemplo {"dias": 15}).',
				});
			}
		} catch {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["metadata_json"],
				message: "Los metadatos no contienen un JSON válido.",
			});
		}
	});

export type CreateCatalogItemFormValues = z.input<typeof catalogItemFormSchema>;
export type UpdateCatalogItemFormValues = z.input<typeof catalogItemFormSchema>;
export type CatalogItemFormValues = z.input<typeof catalogItemFormSchema>;

/**
 * Converts the dialog's JSON text into the `metadata` object accepted by the
 * repository. Callers validate the form first; an empty string means "keep no
 * metadata".
 */
export function parseMetadataJson(value: string | undefined): Record<string, unknown> | undefined {
	if (!value || !value.trim()) {
		return undefined;
	}

	const parsed = JSON.parse(value) as unknown;
	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
		return undefined;
	}

	return parsed as Record<string, unknown>;
}
