import { ApiError, getApiErrorMessage } from "@/lib/api";

import type {
	AdminUser,
	AdminUserFieldErrors,
	AdminUserFormValues,
	CreateAdminUserInput,
	UpdateAdminUserInput,
} from "../types";

const FIELD_NAMES = new Set([
	"username",
	"email",
	"password",
	"first_name",
	"last_name",
	"phone",
	"birth_date",
	"address",
	"is_active",
	"is_staff",
	"is_superuser",
]);

export function getAdminUserDisplayName(
	user: Pick<AdminUser, "first_name" | "last_name" | "username">
) {
	const fullName = `${user.first_name} ${user.last_name}`.trim();
	return fullName || user.username;
}

export function formatAdminUserDate(value: string | null | undefined): string {
	if (!value) return "—";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "—";
	return date.toLocaleDateString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	});
}

export function formatAdminUserDateTime(value: string | null | undefined): string {
	if (!value) return "—";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "—";
	return date.toLocaleString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function normalizeOptional(value: string): string | null {
	const cleaned = value.trim();
	return cleaned || null;
}

function normalizeBase(values: AdminUserFormValues) {
	return {
		username: values.username.trim(),
		email: values.email.trim().toLowerCase(),
		first_name: values.first_name.trim(),
		last_name: values.last_name.trim(),
		phone: normalizeOptional(values.phone),
		birth_date: normalizeOptional(values.birth_date),
		address: normalizeOptional(values.address),
		is_active: values.is_active,
		is_staff: values.is_staff,
		is_superuser: values.is_superuser,
	};
}

export function toCreateAdminUserInput(values: AdminUserFormValues): CreateAdminUserInput {
	return {
		...normalizeBase(values),
		password: values.password,
	};
}

export function toUpdateAdminUserInput(values: AdminUserFormValues): UpdateAdminUserInput {
	const payload: UpdateAdminUserInput = normalizeBase(values);
	if (values.password) {
		payload.password = values.password;
	}
	return payload;
}

function cleanDjangoValidationMessage(value: string): string {
	const match = value.match(/ErrorDetail\(string=(['"])([\s\S]*?)\1, code=/);
	if (match?.[2]) {
		return match[2];
	}
	return value;
}

export function getAdminUserFormErrors(
	error: unknown,
	fallback = "No se pudo guardar el usuario."
): AdminUserFieldErrors {
	if (!(error instanceof ApiError)) {
		return {
			submit: error instanceof Error ? error.message : fallback,
		};
	}

	const rawMessage = error.response?.message ?? error.message;
	const fieldMatch = rawMessage.match(/^([a-z_]+):\s*([\s\S]*)$/);

	if (fieldMatch && FIELD_NAMES.has(fieldMatch[1])) {
		return {
			[fieldMatch[1] as keyof AdminUserFieldErrors]:
				cleanDjangoValidationMessage(fieldMatch[2]) || getApiErrorMessage(error, fallback),
		} as AdminUserFieldErrors;
	}

	return {
		submit: cleanDjangoValidationMessage(getApiErrorMessage(error, fallback)),
	};
}
