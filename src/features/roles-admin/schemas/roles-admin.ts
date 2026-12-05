import { z } from "zod";

/**
 * Role code format: uppercase letters, digits, hyphens or underscores (e.g. `ADM-S`, `AUD-I`).
 */
export const ROLE_CODE_REGEX = /^[A-Z0-9][A-Z0-9_-]{1,19}$/;

/**
 * RNF-05 atomic permission code pattern: `recurso:accion` in lowercase snake_case.
 */
export const PERMISSION_CODE_REGEX = /^[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$/;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const createRoleSchema = z.object({
	codigo: z
		.string()
		.trim()
		.toUpperCase()
		.regex(
			ROLE_CODE_REGEX,
			"El código debe tener entre 2 y 20 caracteres en mayúsculas, números, guion o guion bajo (ej. AUD-I)."
		)
		.refine((value) => value !== "ANA-T", {
			message: "El código histórico ANA-T no puede crearse ni reactivarse (RN-05).",
		}),
	nombre: z
		.string()
		.trim()
		.min(3, "El nombre debe tener al menos 3 caracteres.")
		.max(100, "El nombre no puede superar 100 caracteres."),
	descripcion: z
		.string()
		.trim()
		.min(10, "La descripción debe tener al menos 10 caracteres.")
		.max(300, "La descripción no puede superar 300 caracteres."),
	orden: z.coerce
		.number()
		.int("El orden debe ser un número entero.")
		.min(1, "El orden mínimo es 1.")
		.max(999, "El orden máximo es 999."),
	es_asignable: z.boolean(),
	activo: z.boolean().optional(),
});

export const updateRoleSchema = z.object({
	nombre: z
		.string()
		.trim()
		.min(3, "El nombre debe tener al menos 3 caracteres.")
		.max(100, "El nombre no puede superar 100 caracteres."),
	descripcion: z
		.string()
		.trim()
		.min(10, "La descripción debe tener al menos 10 caracteres.")
		.max(300, "La descripción no puede superar 300 caracteres."),
	orden: z.coerce
		.number()
		.int("El orden debe ser un número entero.")
		.min(1, "El orden mínimo es 1.")
		.max(999, "El orden máximo es 999."),
	es_asignable: z.boolean(),
	activo: z.boolean(),
});

export const createPermissionSchema = z.object({
	codigo: z
		.string()
		.trim()
		.toLowerCase()
		.regex(
			PERMISSION_CODE_REGEX,
			"El código debe seguir el patrón recurso:accion en minúsculas (ej. fuentes:exportar)."
		),
	nombre: z
		.string()
		.trim()
		.min(3, "El nombre debe tener al menos 3 caracteres.")
		.max(100, "El nombre no puede superar 100 caracteres."),
	descripcion: z
		.string()
		.trim()
		.min(5, "La descripción debe tener al menos 5 caracteres.")
		.max(250, "La descripción no puede superar 250 caracteres."),
	modulo: z
		.string()
		.trim()
		.min(2, "Indica el módulo asociado (ej. M02, M06).")
		.max(12, "El código de módulo es demasiado largo."),
});

export const assignRoleSchema = z
	.object({
		usuario_id: z.coerce.number().int().positive("Selecciona un usuario válido."),
		rol_codigo: z.string().trim().min(2, "Selecciona un rol válido."),
		fecha_vencimiento: z
			.string()
			.trim()
			.nullable()
			.optional()
			.transform((value) => (value ? value : null))
			.refine((value) => value === null || ISO_DATE_REGEX.test(value), {
				message: "La fecha de vencimiento debe usar el formato AAAA-MM-DD.",
			}),
		motivo_asignacion: z
			.string()
			.trim()
			.min(5, "Indica el motivo de la asignación (mínimo 5 caracteres).")
			.max(300, "El motivo no puede superar 300 caracteres."),
		es_suplencia: z.boolean().optional().default(false),
		rol_suplido_codigo: z
			.string()
			.trim()
			.nullable()
			.optional()
			.transform((value) => (value ? value : null)),
	})
	.superRefine((data, ctx) => {
		if (data.es_suplencia && !data.rol_suplido_codigo) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["rol_suplido_codigo"],
				message: "Selecciona el rol suplido cuando registras una suplencia (RN-08).",
			});
		}
	});

export const revokeRoleSchema = z.object({
	motivo_revocacion: z
		.string()
		.trim()
		.min(5, "Indica el motivo de la revocación (mínimo 5 caracteres).")
		.max(300, "El motivo no puede superar 300 caracteres."),
});

export type CreateRoleFormValues = z.input<typeof createRoleSchema>;
export type UpdateRoleFormValues = z.input<typeof updateRoleSchema>;
export type CreatePermissionFormValues = z.input<typeof createPermissionSchema>;
export type AssignRoleFormValues = z.input<typeof assignRoleSchema>;
export type RevokeRoleFormValues = z.input<typeof revokeRoleSchema>;
