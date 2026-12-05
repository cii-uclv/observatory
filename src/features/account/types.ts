import type { DiaSemanaCodigo, PreferenciaNotificacionCodigo, RolCodigo } from "@/lib/mock";

/**
 * Minimal identity passed from the app/workspace layer into the account
 * repository so `features/account` never imports `features/auth`.
 */
export interface AccountActor {
	usuario_id: number;
	nombre_usuario: string;
	correo_electronico?: string;
	nombres?: string;
	apellidos?: string;
	roles: RolCodigo[];
	rol_efectivo: RolCodigo;
	telefono?: string | null;
	fecha_nacimiento?: string | null;
	direccion?: string | null;
	foto?: string | null;
}

/**
 * Combined `usuario` + `perfil_usuario` view matching `GET/PATCH /auth/me/`.
 */
export interface AccountProfile {
	usuario_id: number;
	nombre_usuario: string;
	correo_electronico: string;
	nombres: string;
	apellidos: string;
	roles: RolCodigo[];
	rol_principal: RolCodigo | null;
	activo: boolean;
	telefono: string | null;
	fecha_nacimiento: string | null;
	direccion: string | null;
	foto: string | null;
	actualizado_en: string;
}

export interface UpdateProfilePayload {
	nombres: string;
	apellidos: string;
	telefono: string | null;
	fecha_nacimiento: string | null;
	direccion: string | null;
	foto: string | null;
}

export interface ChangePasswordPayload {
	current_password: string;
	new_password: string;
}

export interface ChangePasswordResult {
	updated: true;
	changed_at: string;
	message: string;
}

/**
 * Notification preferences view matching `GET/PATCH /auth/me/preferencias-notificacion/`.
 */
export interface NotificationPreferences {
	preferencia_notificacion: PreferenciaNotificacionCodigo;
	digest_dia_semana: DiaSemanaCodigo | null;
	digest_hora: string | null;
	acepta_emails: boolean;
	actualizado_en: string;
}

export interface UpdateNotificationPreferencesPayload {
	preferencia_notificacion: PreferenciaNotificacionCodigo;
	digest_dia_semana: DiaSemanaCodigo | null;
	digest_hora: string | null;
	acepta_emails: boolean;
}

export interface AccountRepository {
	getProfile(actor: AccountActor): Promise<AccountProfile>;
	updateProfile(
		actor: AccountActor,
		targetUserId: number,
		input: UpdateProfilePayload
	): Promise<AccountProfile>;
	changePassword(actor: AccountActor, input: ChangePasswordPayload): Promise<ChangePasswordResult>;
	getNotificationPreferences(actor: AccountActor): Promise<NotificationPreferences>;
	updateNotificationPreferences(
		actor: AccountActor,
		input: UpdateNotificationPreferencesPayload
	): Promise<NotificationPreferences>;
}
