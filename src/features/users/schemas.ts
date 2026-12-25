/**
 * User Validation Schemas
 *
 * Zod schemas aligned with the backend user contract.
 */

import { z } from "zod";

import type { CreateUserDto, UpdateUserDto, UserFilters } from "./types";

const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;

export const usernameSchema = z
	.string()
	.trim()
	.min(3, "El usuario debe tener al menos 3 caracteres")
	.max(50, "El usuario debe tener menos de 50 caracteres");

export const emailSchema = z
	.string()
	.trim()
	.toLowerCase()
	.email("Correo electrónico inválido")
	.max(254);

export const passwordSchema = z
	.string()
	.min(8, "La contraseña debe tener al menos 8 caracteres")
	.max(128, "La contraseña debe tener menos de 128 caracteres");

export const firstNameSchema = z.string().trim().min(1, "El nombre es obligatorio").max(128);

export const lastNameSchema = z.string().trim().min(1, "El apellido es obligatorio").max(250);

export const phoneSchema = z
	.string()
	.trim()
	.regex(phoneRegex, "Formato de teléfono inválido")
	.or(z.literal(""))
	.nullable()
	.optional();

export const birthDateSchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida (YYYY-MM-DD)")
	.nullable()
	.optional();

export const createUserSchema = z
	.object({
		username: usernameSchema,
		email: emailSchema,
		password: passwordSchema,
		first_name: firstNameSchema,
		last_name: lastNameSchema,
		phone: phoneSchema,
		birth_date: birthDateSchema,
		address: z.string().trim().max(500).nullable().optional(),
		is_staff: z.boolean().optional(),
		is_superuser: z.boolean().optional(),
		is_active: z.boolean().optional(),
	})
	.strict();

export const updateUserSchema = z
	.object({
		username: usernameSchema.optional(),
		email: emailSchema.optional(),
		password: passwordSchema.optional(),
		first_name: firstNameSchema.optional(),
		last_name: lastNameSchema.optional(),
		phone: phoneSchema,
		birth_date: birthDateSchema,
		address: z.string().trim().max(500).nullable().optional(),
		is_staff: z.boolean().optional(),
		is_superuser: z.boolean().optional(),
		is_active: z.boolean().optional(),
	})
	.strict()
	.refine((data) => Object.keys(data).length > 0, {
		message: "Debe proporcionar al menos un campo",
	});

export const updateUserPasswordSchema = z
	.object({
		password: passwordSchema,
	})
	.strict();

export const userFiltersSchema = z
	.object({
		search: z.string().min(1).optional(),
		is_active: z.boolean().optional(),
		is_staff: z.boolean().optional(),
		is_superuser: z.boolean().optional(),
		include_inactive: z.boolean().optional(),
		page: z.number().int().positive().optional(),
		page_size: z.number().int().positive().max(100).optional(),
	})
	.strict();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateUserPasswordInput = z.infer<typeof updateUserPasswordSchema>;
export type UserFiltersInput = z.infer<typeof userFiltersSchema>;

export type CreateUserDtoSchema = CreateUserDto;
export type UpdateUserDtoSchema = UpdateUserDto;
export type UserFiltersSchema = UserFilters;
