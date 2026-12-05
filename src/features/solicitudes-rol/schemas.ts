import { z } from "zod";

export const GRADOS_ACADEMICOS = [
	"Licenciatura",
	"Máster",
	"Doctorado",
	"Investigador/a",
	"Otro",
] as const;

export const AREAS_INTERES = [
	"Energía",
	"Minería",
	"Transición energética",
	"Política científica",
	"Salud",
	"Tecnologías de la información",
	"Otra",
] as const;

export const createSolicitudRolSchema = z.object({
	institucion: z
		.string()
		.trim()
		.min(3, "Indica tu institución (mínimo 3 caracteres).")
		.max(150, "La institución no puede superar 150 caracteres."),
	grado_academico: z
		.string()
		.trim()
		.min(1, "Selecciona tu grado académico.")
		.max(80, "El grado académico es demasiado largo."),
	area_interes: z
		.string()
		.trim()
		.min(1, "Selecciona un área de interés.")
		.max(120, "El área de interés es demasiado larga."),
	motivacion: z
		.string()
		.trim()
		.min(20, "Explica tu motivación (mínimo 20 caracteres).")
		.max(1000, "La motivación no puede superar 1000 caracteres."),
	truthfulness: z.boolean().refine((value) => value, {
		message: "Debes declarar que la información es veraz.",
	}),
});

export const resolveSolicitudRolSchema = z
	.object({
		decision: z.enum(["aprobar", "rechazar"]),
		observaciones: z
			.string()
			.trim()
			.max(1000, "Las observaciones no pueden superar 1000 caracteres.")
			.optional()
			.or(z.literal("")),
	})
	.superRefine((data, ctx) => {
		if (data.decision === "rechazar" && (!data.observaciones || data.observaciones.length < 10)) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["observaciones"],
				message: "El rechazo requiere observaciones de al menos 10 caracteres.",
			});
		}
	});

export type CreateSolicitudRolFormInput = z.input<typeof createSolicitudRolSchema>;
export type CreateSolicitudRolFormValues = z.output<typeof createSolicitudRolSchema>;
export type ResolveSolicitudRolFormInput = z.input<typeof resolveSolicitudRolSchema>;
export type ResolveSolicitudRolFormValues = z.output<typeof resolveSolicitudRolSchema>;
