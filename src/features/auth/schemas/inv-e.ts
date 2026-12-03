import { z } from "zod";

export const invERequestSchema = z.object({
	institution: z
		.string()
		.trim()
		.min(3, "Indica tu institución")
		.max(200, "La institución no puede exceder 200 caracteres"),
	academicDegree: z.string().min(1, "Selecciona tu grado académico"),
	interestArea: z.string().min(1, "Selecciona tu área de interés"),
	motivation: z
		.string()
		.trim()
		.min(20, "Cuéntanos brevemente tu motivación (mínimo 20 caracteres)")
		.max(800, "La motivación no puede exceder 800 caracteres"),
	truthfulness: z.boolean().refine((value) => value, {
		message: "Debes declarar que la información es veraz",
	}),
});

export type InvERequestInput = z.infer<typeof invERequestSchema>;
