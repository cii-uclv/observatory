import { z } from "zod";

import { DIA_SEMANA_VALUES, PREFERENCIA_NOTIFICACION_VALUES } from "../const/preferences";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_24H_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_PATTERN = /^[0-9+\-() ]{7,24}$/;

function isValidIsoDate(value: string): boolean {
	if (!ISO_DATE_PATTERN.test(value)) {
		return false;
	}

	const [year, month, day] = value.split("-").map(Number);
	const parsed = new Date(Date.UTC(year, month - 1, day));
	return (
		parsed.getUTCFullYear() === year &&
		parsed.getUTCMonth() === month - 1 &&
		parsed.getUTCDate() === day
	);
}

const optionalTrimmedString = (maxLength: number, maxMessage: string) =>
	z
		.union([z.string(), z.null(), z.undefined()])
		.transform((value) => {
			if (value === null || value === undefined) {
				return null;
			}
			const trimmed = value.trim();
			return trimmed.length === 0 ? null : trimmed;
		})
		.refine((value) => value === null || value.length <= maxLength, {
			message: maxMessage,
		});

export const profileSchema = z.object({
	nombres: z
		.string()
		.trim()
		.min(1, "El nombre es obligatorio")
		.max(128, "El nombre no puede exceder 128 caracteres"),
	apellidos: z
		.string()
		.trim()
		.min(1, "Los apellidos son obligatorios")
		.max(250, "Los apellidos no pueden exceder 250 caracteres"),
	telefono: optionalTrimmedString(24, "El teléfono no puede exceder 24 caracteres").refine(
		(value) => value === null || PHONE_PATTERN.test(value),
		{
			message: "Introduce un número de teléfono válido (7 a 24 caracteres)",
		}
	),
	fecha_nacimiento: optionalTrimmedString(10, "La fecha debe tener el formato AAAA-MM-DD").refine(
		(value) => value === null || isValidIsoDate(value),
		{
			message: "Introduce una fecha válida en formato AAAA-MM-DD",
		}
	),
	direccion: optionalTrimmedString(300, "La dirección no puede exceder 300 caracteres"),
	foto: optionalTrimmedString(500, "La URL de la foto no puede exceder 500 caracteres").refine(
		(value) => {
			if (value === null) {
				return true;
			}
			try {
				const parsed = new URL(value);
				return parsed.protocol === "http:" || parsed.protocol === "https:";
			} catch {
				return false;
			}
		},
		{
			message: "Introduce una URL válida que comience con http:// o https://",
		}
	),
});

export const changePasswordSchema = z
	.object({
		current_password: z
			.string()
			.min(1, "La contraseña actual es obligatoria")
			.max(128, "La contraseña no puede exceder 128 caracteres"),
		new_password: z
			.string()
			.min(8, "La nueva contraseña debe tener al menos 8 caracteres")
			.max(128, "La nueva contraseña no puede exceder 128 caracteres"),
		confirm_password: z.string().min(1, "Debes confirmar la nueva contraseña"),
	})
	.superRefine((data, context) => {
		if (data.new_password !== data.confirm_password) {
			context.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Las contraseñas nuevas no coinciden",
				path: ["confirm_password"],
			});
		}

		if (data.current_password && data.current_password === data.new_password) {
			context.addIssue({
				code: z.ZodIssueCode.custom,
				message: "La nueva contraseña debe ser diferente a la actual",
				path: ["new_password"],
			});
		}
	});

export const notificationPreferencesSchema = z
	.object({
		preferencia_notificacion: z.enum(PREFERENCIA_NOTIFICACION_VALUES),
		digest_dia_semana: z.enum(DIA_SEMANA_VALUES).nullable(),
		digest_hora: z
			.union([z.string(), z.null(), z.undefined()])
			.transform((value) => {
				if (value === null || value === undefined) {
					return null;
				}
				const trimmed = value.trim();
				return trimmed.length === 0 ? null : trimmed;
			})
			.refine((value) => value === null || TIME_24H_PATTERN.test(value), {
				message: "Introduce una hora válida en formato HH:MM",
			}),
		acepta_emails: z.boolean(),
	})
	.superRefine((data, context) => {
		if (!data.acepta_emails) {
			return;
		}

		if (data.preferencia_notificacion === "semanal" && !data.digest_dia_semana) {
			context.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Selecciona un día de la semana para el resumen semanal",
				path: ["digest_dia_semana"],
			});
		}

		if (
			(data.preferencia_notificacion === "diaria" || data.preferencia_notificacion === "semanal") &&
			!data.digest_hora
		) {
			context.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Selecciona la hora de envío del resumen",
				path: ["digest_hora"],
			});
		}
	});

export type ProfileFormInput = z.input<typeof profileSchema>;
export type ProfileFormValues = z.output<typeof profileSchema>;
export type ChangePasswordFormInput = z.input<typeof changePasswordSchema>;
export type ChangePasswordFormValues = z.output<typeof changePasswordSchema>;
export type NotificationPreferencesFormInput = z.input<typeof notificationPreferencesSchema>;
export type NotificationPreferencesFormValues = z.output<typeof notificationPreferencesSchema>;
