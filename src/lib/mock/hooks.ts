/**
 * Event hooks for notifications and audit.
 *
 * These are the seams later features use after a transition: append the
 * notification/audit entry and emit a typed event. No UI or HTTP is involved.
 */

import { mutateMockDb } from "./db";
import { type MockEventMap, mockEvents } from "./events";
import { nextMockId } from "./ids";
import type {
	LogAuditoria,
	MockDatabase,
	Notificacion,
	OperacionAuditoria,
	OrigenDato,
	RolCodigo,
	TipoEventoNotificacion,
} from "./types";

export interface CreateNotificationInput {
	tipo_evento: TipoEventoNotificacion;
	destinatario_rol: RolCodigo;
	destinatario_usuario_id?: number | null;
	mensaje: string;
	solicitud_id?: string | null;
	conciliacion_id?: string | null;
	accion_url?: string | null;
	leida?: boolean;
	fecha_creacion?: string;
	origen?: OrigenDato;
}

export interface CreateAuditLogInput {
	entidad_tipo: string;
	entidad_id: string;
	operacion: OperacionAuditoria;
	actor_rol: RolCodigo;
	actor_usuario_id?: number | null;
	justificacion?: string | null;
	valores_anteriores?: Record<string, unknown> | null;
	valores_nuevos?: Record<string, unknown> | null;
	fecha?: string;
	origen?: OrigenDato;
}

export function appendNotification(db: MockDatabase, input: CreateNotificationInput): Notificacion {
	const notificacion: Notificacion = {
		notificacion_id: nextMockId(
			"NOT",
			db.notificaciones.map((item) => item.notificacion_id)
		),
		tipo_evento: input.tipo_evento,
		destinatario_rol: input.destinatario_rol,
		destinatario_usuario_id: input.destinatario_usuario_id ?? null,
		mensaje: input.mensaje,
		solicitud_id: input.solicitud_id ?? null,
		conciliacion_id: input.conciliacion_id ?? null,
		accion_url: input.accion_url ?? null,
		leida: input.leida ?? false,
		fecha_creacion: input.fecha_creacion ?? new Date().toISOString(),
		fecha_lectura: null,
		origen: input.origen ?? "demo",
	};

	db.notificaciones.push(notificacion);
	return notificacion;
}

export function appendAuditLog(db: MockDatabase, input: CreateAuditLogInput): LogAuditoria {
	const log: LogAuditoria = {
		log_id: nextMockId(
			"AUD",
			db.logs_auditoria.map((item) => item.log_id)
		),
		entidad_tipo: input.entidad_tipo,
		entidad_id: input.entidad_id,
		operacion: input.operacion,
		actor_rol: input.actor_rol,
		actor_usuario_id: input.actor_usuario_id ?? null,
		justificacion: input.justificacion ?? null,
		valores_anteriores: input.valores_anteriores ?? null,
		valores_nuevos: input.valores_nuevos ?? null,
		fecha: input.fecha ?? new Date().toISOString(),
		origen: input.origen ?? "demo",
	};

	db.logs_auditoria.push(log);
	return log;
}

/**
 * Appends a notification and emits `notification.created`.
 */
export function emitNotification(input: CreateNotificationInput): Notificacion {
	const notificacion = mutateMockDb((db) => appendNotification(db, input));
	mockEvents.emit("notification.created", notificacion);
	return notificacion;
}

/**
 * Appends an audit entry and emits `audit.logged`.
 */
export function emitAuditLog(input: CreateAuditLogInput): LogAuditoria {
	const log = mutateMockDb((db) => appendAuditLog(db, input));
	mockEvents.emit("audit.logged", log);
	return log;
}

export function onMockEvent<E extends keyof MockEventMap>(
	event: E,
	listener: (payload: MockEventMap[E]) => void
): () => void {
	return mockEvents.on(event, listener);
}
