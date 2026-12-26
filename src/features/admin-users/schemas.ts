/**
 * Admin Users Validation Schemas
 *
 * Zod schemas aligned with the backend user contract.
 */

import { z } from "zod";

const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
const birthDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const adminUsernameSchema = z
	.string()
	.trim()
	.min(3, "El usuario debe tener al menos 3 caracteres")
	.max(50, "El usuario debe tener menos de 50 caracteres");

export const adminEmailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.email("Correo electrónico inválido")
	.max(254, "El correo no puede exceder 254 caracteres");

export const adminPasswordSchema = z
	.string()
	.min(8, "La contraseña debe tener al menos 8 caracteres")
	.max(128, "La contraseña debe tener menos de 128 caracteres");

export const adminFirstNameSchema = z
	.string()
	.trim()
	.min(1, "El nombre es obligatorio")
	.max(128, "El nombre no puede exceder 128 caracteres");

export const adminLastNameSchema = z
	.string()
	.trim()
	.min(1, "El apellido es obligatorio")
	.max(250, "El apellido no puede exceder 250 caracteres");

export const adminPhoneSchema = z
	.string()
	.trim()
	.refine((value) => value === "" || phoneRegex.test(value), {
		message: "Formato de teléfono inválido",
	});

export const adminBirthDateSchema = z
	.string()
	.trim()
	.refine((value) => value === "" || birthDateRegex.test(value), {
		message: "Fecha inválida (YYYY-MM-DD)",
	})
	.refine(
		(value) => {
			if (!value || !birthDateRegex.test(value)) return true;
			const today = new Date();
			const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
			return value <= localToday;
		},
		{ message: "La fecha de nacimiento no puede ser futura" }
	);

export const adminAddressSchema = z.string().trim().max(500, "La dirección es demasiado larga");

const baseFormSchema = z.object({
	username: adminUsernameSchema,
	email: adminEmailSchema,
	first_name: adminFirstNameSchema,
	last_name: adminLastNameSchema,
	phone: adminPhoneSchema,
	birth_date: adminBirthDateSchema,
	address: adminAddressSchema,
	is_active: z.boolean(),
	is_staff: z.boolean(),
	is_superuser: z.boolean(),
});

export const createAdminUserSchema = baseFormSchema.extend({
	password: adminPasswordSchema,
});

export const updateAdminUserSchema = baseFormSchema.extend({
	password: z.union([z.literal(""), adminPasswordSchema]),
});

export const adminUserFiltersSchema = z.object({
	search: z.string().trim().min(1).optional(),
	is_active: z.boolean().optional(),
	is_staff: z.boolean().optional(),
	is_superuser: z.boolean().optional(),
	include_inactive: z.boolean().optional(),
	page: z.number().int().positive().optional(),
	page_size: z.number().int().positive().max(100).optional(),
});

export type CreateAdminUserFormInput = z.infer<typeof createAdminUserSchema>;
export type UpdateAdminUserFormInput = z.infer<typeof updateAdminUserSchema>;
export type AdminUserFiltersInput = z.infer<typeof adminUserFiltersSchema>;
