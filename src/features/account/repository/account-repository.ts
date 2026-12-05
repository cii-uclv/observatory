import type { ZodError } from "zod";

import { createDataError, type DataErrorFields, forbiddenError, validationError } from "@/lib/data";
import {
	appendAuditLog,
	getMockDb,
	getMockErrorScenario,
	mockEvents,
	mutateMockDb,
	type PerfilUsuario,
	simulateLatency,
	throwMockScenario,
	type UsuarioDemo,
} from "@/lib/mock";

import { DEFAULT_NOTIFICATION_PREFERENCES } from "../const/preferences";
import { notificationPreferencesSchema, profileSchema } from "../schemas/account";
import type {
	AccountActor,
	AccountProfile,
	AccountRepository,
	ChangePasswordPayload,
	ChangePasswordResult,
	NotificationPreferences,
	UpdateNotificationPreferencesPayload,
	UpdateProfilePayload,
} from "../types";

/**
 * Sentinel value that simulates an invalid current password before the user
 * has changed their password once in the current mock runtime.
 */
export const MOCK_INVALID_PASSWORD_SENTINEL = "incorrecta";

/**
 * In-memory password digest store (never persisted in plaintext or logged).
 */
const mockPasswordDigests = new Map<number, string>();

function digestPassword(raw: string): string {
	let hash = 2166136261;
	for (let index = 0; index < raw.length; index += 1) {
		hash ^= raw.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return `mock_fnv1a_${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

export function resetMockAccountPasswords(): void {
	mockPasswordDigests.clear();
}

function zodErrorToFields(error: ZodError): DataErrorFields {
	const fields: DataErrorFields = {};
	for (const issue of error.issues) {
		const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
		fields[key] = [...(fields[key] ?? []), issue.message];
	}
	return fields;
}

function findUsuario(usuarios: UsuarioDemo[], actor: AccountActor): UsuarioDemo | undefined {
	return (
		usuarios.find((item) => item.usuario_id === actor.usuario_id) ??
		usuarios.find((item) => item.nombre_usuario === actor.nombre_usuario)
	);
}

function ensurePerfilUsuario(
	perfiles: PerfilUsuario[],
	usuarioId: number,
	actor: AccountActor,
	now: string
): PerfilUsuario {
	const existing = perfiles.find((item) => item.usuario_id === usuarioId);
	if (existing) {
		return existing;
	}

	const nextPerfilId = perfiles.reduce((max, item) => Math.max(max, item.perfil_usuario_id), 0) + 1;

	const created: PerfilUsuario = {
		perfil_usuario_id: nextPerfilId,
		usuario_id: usuarioId,
		telefono: actor.telefono ?? null,
		fecha_nacimiento: actor.fecha_nacimiento ?? null,
		direccion: actor.direccion ?? null,
		foto: actor.foto ?? null,
		preferencia_notificacion: DEFAULT_NOTIFICATION_PREFERENCES.preferencia_notificacion,
		digest_dia_semana: DEFAULT_NOTIFICATION_PREFERENCES.digest_dia_semana,
		digest_hora: DEFAULT_NOTIFICATION_PREFERENCES.digest_hora,
		acepta_emails: DEFAULT_NOTIFICATION_PREFERENCES.acepta_emails,
		creado_en: now,
		actualizado_en: now,
	};

	perfiles.push(created);
	return created;
}

function buildAccountProfile(
	actor: AccountActor,
	usuario: UsuarioDemo | undefined,
	perfil: PerfilUsuario | undefined
): AccountProfile {
	const roles = usuario?.roles.length ? [...usuario.roles] : [...actor.roles];
	const updatedAt = perfil?.actualizado_en ?? usuario?.actualizado_en ?? new Date().toISOString();

	return {
		usuario_id: usuario?.usuario_id ?? actor.usuario_id,
		nombre_usuario: usuario?.nombre_usuario ?? actor.nombre_usuario,
		correo_electronico:
			usuario?.correo_electronico ??
			actor.correo_electronico ??
			`${actor.nombre_usuario}@observatorio.test`,
		nombres: usuario?.nombres ?? actor.nombres ?? actor.nombre_usuario,
		apellidos: usuario?.apellidos ?? actor.apellidos ?? "",
		roles,
		rol_principal: roles[0] ?? actor.rol_efectivo ?? null,
		activo: usuario?.activo ?? true,
		telefono: perfil?.telefono ?? actor.telefono ?? null,
		fecha_nacimiento: perfil?.fecha_nacimiento ?? actor.fecha_nacimiento ?? null,
		direccion: perfil?.direccion ?? actor.direccion ?? null,
		foto: perfil?.foto ?? actor.foto ?? null,
		actualizado_en: updatedAt,
	};
}

function buildNotificationPreferences(perfil: PerfilUsuario | undefined): NotificationPreferences {
	return {
		preferencia_notificacion:
			perfil?.preferencia_notificacion ?? DEFAULT_NOTIFICATION_PREFERENCES.preferencia_notificacion,
		digest_dia_semana:
			perfil?.digest_dia_semana ?? DEFAULT_NOTIFICATION_PREFERENCES.digest_dia_semana,
		digest_hora: perfil?.digest_hora ?? DEFAULT_NOTIFICATION_PREFERENCES.digest_hora,
		acepta_emails: perfil?.acepta_emails ?? DEFAULT_NOTIFICATION_PREFERENCES.acepta_emails,
		actualizado_en: perfil?.actualizado_en ?? new Date().toISOString(),
	};
}

function normalizePreferences(
	parsed: UpdateNotificationPreferencesPayload
): UpdateNotificationPreferencesPayload {
	if (!parsed.acepta_emails) {
		return {
			preferencia_notificacion: parsed.preferencia_notificacion,
			digest_dia_semana: null,
			digest_hora: null,
			acepta_emails: false,
		};
	}

	if (
		parsed.preferencia_notificacion === "inmediata" ||
		parsed.preferencia_notificacion === "ninguna"
	) {
		return {
			preferencia_notificacion: parsed.preferencia_notificacion,
			digest_dia_semana: null,
			digest_hora: null,
			acepta_emails: true,
		};
	}

	if (parsed.preferencia_notificacion === "diaria") {
		return {
			preferencia_notificacion: "diaria",
			digest_dia_semana: null,
			digest_hora: parsed.digest_hora,
			acepta_emails: true,
		};
	}

	return {
		preferencia_notificacion: "semanal",
		digest_dia_semana: parsed.digest_dia_semana,
		digest_hora: parsed.digest_hora,
		acepta_emails: true,
	};
}

export function createMockAccountRepository(): AccountRepository {
	return {
		async getProfile(actor: AccountActor): Promise<AccountProfile> {
			await simulateLatency("list");
			throwMockScenario(getMockErrorScenario());

			const db = getMockDb();
			const usuario = findUsuario(db.usuarios, actor);
			const targetId = usuario?.usuario_id ?? actor.usuario_id;
			const perfil = db.perfiles_usuario.find((item) => item.usuario_id === targetId);

			return buildAccountProfile(actor, usuario, perfil);
		},

		async updateProfile(
			actor: AccountActor,
			targetUserId: number,
			input: UpdateProfilePayload
		): Promise<AccountProfile> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			if (targetUserId !== actor.usuario_id) {
				throw forbiddenError("No tienes permisos para editar el perfil de otro usuario.");
			}

			const parsed = profileSchema.safeParse(input);
			if (!parsed.success) {
				throw validationError(
					"Revisa los campos del perfil antes de guardar.",
					zodErrorToFields(parsed.error)
				);
			}

			const now = new Date().toISOString();
			const { profile, auditLog } = mutateMockDb((db) => {
				const usuario = findUsuario(db.usuarios, actor);
				const resolvedUserId = usuario?.usuario_id ?? actor.usuario_id;
				const perfil = ensurePerfilUsuario(db.perfiles_usuario, resolvedUserId, actor, now);

				const previousValues = {
					nombres: usuario?.nombres ?? actor.nombres ?? actor.nombre_usuario,
					apellidos: usuario?.apellidos ?? actor.apellidos ?? "",
					telefono: perfil.telefono,
					fecha_nacimiento: perfil.fecha_nacimiento,
					direccion: perfil.direccion,
					foto: perfil.foto,
				};

				if (usuario) {
					usuario.nombres = parsed.data.nombres;
					usuario.apellidos = parsed.data.apellidos;
					usuario.actualizado_en = now;
				}

				perfil.telefono = parsed.data.telefono;
				perfil.fecha_nacimiento = parsed.data.fecha_nacimiento;
				perfil.direccion = parsed.data.direccion;
				perfil.foto = parsed.data.foto;
				perfil.actualizado_en = now;

				const nextValues = {
					nombres: parsed.data.nombres,
					apellidos: parsed.data.apellidos,
					telefono: perfil.telefono,
					fecha_nacimiento: perfil.fecha_nacimiento,
					direccion: perfil.direccion,
					foto: perfil.foto,
				};

				const log = appendAuditLog(db, {
					entidad_tipo: "perfil_usuario",
					entidad_id: String(perfil.perfil_usuario_id),
					operacion: "actualizar",
					actor_rol: actor.rol_efectivo,
					actor_usuario_id: resolvedUserId,
					justificacion: "Actualización de datos de perfil propio.",
					valores_anteriores: previousValues,
					valores_nuevos: nextValues,
					fecha: now,
				});

				const updatedActor: AccountActor = {
					...actor,
					nombres: parsed.data.nombres,
					apellidos: parsed.data.apellidos,
				};

				return {
					profile: buildAccountProfile(updatedActor, usuario, perfil),
					auditLog: log,
				};
			});

			mockEvents.emit("audit.logged", auditLog);
			return profile;
		},

		async changePassword(
			actor: AccountActor,
			input: ChangePasswordPayload
		): Promise<ChangePasswordResult> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			const currentPassword = input.current_password ?? "";
			const newPassword = input.new_password ?? "";

			const fieldErrors: DataErrorFields = {};
			if (currentPassword.length === 0) {
				fieldErrors.current_password = ["La contraseña actual es obligatoria"];
			}
			if (newPassword.length < 8) {
				fieldErrors.new_password = ["La nueva contraseña debe tener al menos 8 caracteres"];
			} else if (newPassword.length > 128) {
				fieldErrors.new_password = ["La nueva contraseña no puede exceder 128 caracteres"];
			} else if (currentPassword === newPassword) {
				fieldErrors.new_password = ["La nueva contraseña debe ser diferente a la actual"];
			}

			if (Object.keys(fieldErrors).length > 0) {
				throw validationError("Revisa los datos del cambio de contraseña.", fieldErrors);
			}

			const storedDigest = mockPasswordDigests.get(actor.usuario_id);
			const invalidCurrent = storedDigest
				? digestPassword(currentPassword) !== storedDigest
				: currentPassword === MOCK_INVALID_PASSWORD_SENTINEL;

			if (invalidCurrent) {
				throw createDataError(
					400,
					"INVALID_CURRENT_PASSWORD",
					"La contraseña actual no coincide con la registrada.",
					{
						current_password: ["La contraseña actual no es correcta."],
					}
				);
			}

			mockPasswordDigests.set(actor.usuario_id, digestPassword(newPassword));
			const now = new Date().toISOString();

			const auditLog = mutateMockDb((db) => {
				const usuario = findUsuario(db.usuarios, actor);
				const resolvedUserId = usuario?.usuario_id ?? actor.usuario_id;
				if (usuario) {
					usuario.actualizado_en = now;
				}

				return appendAuditLog(db, {
					entidad_tipo: "usuario",
					entidad_id: String(resolvedUserId),
					operacion: "actualizar",
					actor_rol: actor.rol_efectivo,
					actor_usuario_id: resolvedUserId,
					justificacion: "Cambio de contraseña del usuario autenticado.",
					valores_anteriores: { contrasena_actualizada: true },
					valores_nuevos: { contrasena_actualizada: true },
					fecha: now,
				});
			});

			mockEvents.emit("audit.logged", auditLog);

			return {
				updated: true,
				changed_at: now,
				message: "Tu contraseña se actualizó correctamente.",
			};
		},

		async getNotificationPreferences(actor: AccountActor): Promise<NotificationPreferences> {
			await simulateLatency("list");
			throwMockScenario(getMockErrorScenario());

			const db = getMockDb();
			const usuario = findUsuario(db.usuarios, actor);
			const targetId = usuario?.usuario_id ?? actor.usuario_id;
			const perfil = db.perfiles_usuario.find((item) => item.usuario_id === targetId);

			return buildNotificationPreferences(perfil);
		},

		async updateNotificationPreferences(
			actor: AccountActor,
			input: UpdateNotificationPreferencesPayload
		): Promise<NotificationPreferences> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			const parsed = notificationPreferencesSchema.safeParse(input);
			if (!parsed.success) {
				throw validationError(
					"Revisa tus preferencias de notificación antes de guardar.",
					zodErrorToFields(parsed.error)
				);
			}

			const normalized = normalizePreferences(parsed.data);
			const now = new Date().toISOString();

			const { preferences, auditLog } = mutateMockDb((db) => {
				const usuario = findUsuario(db.usuarios, actor);
				const resolvedUserId = usuario?.usuario_id ?? actor.usuario_id;
				const perfil = ensurePerfilUsuario(db.perfiles_usuario, resolvedUserId, actor, now);

				const previousValues = {
					preferencia_notificacion: perfil.preferencia_notificacion,
					digest_dia_semana: perfil.digest_dia_semana,
					digest_hora: perfil.digest_hora,
					acepta_emails: perfil.acepta_emails,
				};

				perfil.preferencia_notificacion = normalized.preferencia_notificacion;
				perfil.digest_dia_semana = normalized.digest_dia_semana;
				perfil.digest_hora = normalized.digest_hora;
				perfil.acepta_emails = normalized.acepta_emails;
				perfil.actualizado_en = now;

				const log = appendAuditLog(db, {
					entidad_tipo: "perfil_usuario",
					entidad_id: String(perfil.perfil_usuario_id),
					operacion: "actualizar",
					actor_rol: actor.rol_efectivo,
					actor_usuario_id: resolvedUserId,
					justificacion: "Actualización de preferencias de notificación.",
					valores_anteriores: previousValues,
					valores_nuevos: { ...normalized },
					fecha: now,
				});

				return {
					preferences: buildNotificationPreferences(perfil),
					auditLog: log,
				};
			});

			mockEvents.emit("audit.logged", auditLog);
			return preferences;
		},
	};
}

export const accountRepository: AccountRepository = createMockAccountRepository();
