/**
 * Shared mock domain types.
 *
 * These DTOs keep the `snake_case` names of the backend contract. Feature
 * repositories may expose camelCase models, but the mock snapshot always
 * stores contract-shaped data so the HTTP adapter can replace it.
 */

export type RolCodigo =
	| "ADM-S"
	| "DIR-E"
	| "ANA-S"
	| "GES-I"
	| "ESP-T"
	| "COM-C"
	| "INV-E"
	| "USR-P"
	| "SIS-O";

export type OrigenDato = "seed" | "demo" | "sistema";

export interface Rol {
	codigo: string;
	nombre: string;
	descripcion: string;
	es_sistema: boolean;
	es_asignable: boolean;
	orden: number;
	activo: boolean;
	creado_en: string;
	actualizado_en: string;
}

export interface Permiso {
	codigo: string;
	recurso: string;
	accion: string;
	nombre: string;
	descripcion: string;
	modulo: string;
}

export interface RolPermiso {
	rol: string;
	permiso: string;
}

export interface UsuarioRol {
	usuario_rol_id: string;
	usuario_id: number;
	rol_codigo: string;
	activo: boolean;
	fecha_asignacion: string;
	fecha_vencimiento: string | null;
	fecha_revocacion: string | null;
	motivo_asignacion: string;
	motivo_revocacion: string | null;
	asignado_por_id: number | null;
	revocado_por_id: number | null;
	es_suplencia: boolean;
	rol_suplido_codigo: string | null;
	origen: OrigenDato;
}

export interface UsuarioDemo {
	usuario_id: number;
	nombre_usuario: string;
	correo_electronico: string;
	nombres: string;
	apellidos: string;
	roles: RolCodigo[];
	es_staff: boolean;
	activo: boolean;
	origen: OrigenDato;
	creado_en: string;
	actualizado_en: string;
}

export type PreferenciaNotificacionCodigo = "inmediata" | "diaria" | "semanal" | "ninguna";

export type DiaSemanaCodigo =
	| "lunes"
	| "martes"
	| "miercoles"
	| "jueves"
	| "viernes"
	| "sabado"
	| "domingo";

export interface PerfilUsuario {
	perfil_usuario_id: number;
	usuario_id: number;
	telefono: string | null;
	fecha_nacimiento: string | null;
	direccion: string | null;
	foto: string | null;
	preferencia_notificacion: PreferenciaNotificacionCodigo;
	digest_dia_semana: DiaSemanaCodigo | null;
	digest_hora: string | null;
	acepta_emails: boolean;
	creado_en: string;
	actualizado_en: string;
}

export type EstadoSolicitudCodigo =
	| "REGISTRADA"
	| "EN_VALIDACION_TECNICA"
	| "PENDIENTE_DECISION_INV_E_TECNICA"
	| "EN_VALIDACION_SEMANTICA"
	| "PENDIENTE_DECISION_INV_E_PERTINENCIA"
	| "EN_CONCILIACION"
	| "VALIDADA_ALMACENADA"
	| "EN_COSECHA"
	| "EN_NORMALIZACION_METADATOS"
	| "SIN_FUENTES_VALIDAS"
	| "EN_ANALISIS"
	| "EN_REVISION_EDITORIAL"
	| "PUBLICADA"
	| "CANCELADA"
	| "EXPIRADA"
	| "RECURRENTE_ACTIVA"
	| "PENDIENTE_CONFIRMACION_FUENTES_GES_I";

export type EstadoSolicitudRolCodigo = "PENDIENTE" | "EN_PROCESO" | "APROBADA" | "RECHAZADA";

export interface SolicitudRol {
	solicitud_rol_id: string;
	usuario_id: number;
	nombre_usuario: string;
	correo_electronico: string;
	nombres: string;
	apellidos: string;
	rol_solicitante: RolCodigo;
	institucion: string;
	grado_academico: string;
	area_interes: string;
	motivacion: string;
	estado: EstadoSolicitudRolCodigo;
	fecha_solicitud: string;
	fecha_actualizacion: string;
	revisor_usuario_id: number | null;
	revisor_rol: RolCodigo | null;
	revisor_nombre: string | null;
	fecha_revision: string | null;
	solicitud_aprobada_por: number | null;
	fecha_aprobacion: string | null;
	observaciones: string | null;
	origen: OrigenDato;
}

export interface HistorialSolicitudRol {
	historial_solicitud_rol_id: string;
	solicitud_rol_id: string;
	estado_anterior: EstadoSolicitudRolCodigo | null;
	estado_nuevo: EstadoSolicitudRolCodigo;
	actor_rol: RolCodigo | "SIS-O";
	actor_usuario_id: number | null;
	motivo: string;
	fecha: string;
	origen: OrigenDato;
}

export interface InfoInvestigadorExterno {
	info_investigador_id: string;
	usuario_id: number;
	institucion: string;
	grado_academico: string;
	area_interes: string;
	motivacion: string;
	solicitud_aprobada_por: number | null;
	fecha_aprobacion: string | null;
	ultima_actividad: string;
	origen: OrigenDato;
}

export type PrioridadCodigo = "baja" | "media" | "alta";

export type PeriodicidadCodigo =
	| "unica"
	| "diaria"
	| "semanal"
	| "quincenal"
	| "mensual"
	| "trimestral"
	| "cuatrimestral"
	| "semestral"
	| "anual";

export interface SeoFields {
	creado_en: string;
	actualizado_en: string;
	creado_por: RolCodigo | "SIS-O";
}

export interface Solicitud extends SeoFields {
	solicitud_id: string;
	titulo: string;
	descripcion: string;
	estado: EstadoSolicitudCodigo;
	prioridad: PrioridadCodigo;
	eje_tematico: string;
	periodicidad: PeriodicidadCodigo;
	solicitante_usuario_id: number;
	acciones_pendientes: string[];
	es_recurrente: boolean;
}

export type EstadoRecursoCodigo = "activa" | "inactiva" | "obsoleta" | "suspendida";

export interface Fuente extends SeoFields {
	fuente_id: string;
	nombre: string;
	tipo_fuente: string;
	protocolo: string;
	url: string;
	estado: EstadoRecursoCodigo;
	es_preliminar: boolean;
	permite_cosecha: boolean;
}

export interface HistorialSolicitud {
	historial_id: string;
	solicitud_id: string;
	estado_anterior: EstadoSolicitudCodigo | null;
	estado_nuevo: EstadoSolicitudCodigo;
	actor: RolCodigo | "SIS-O";
	motivo: string;
	fecha: string;
	origen: OrigenDato;
}

export type TipoEventoNotificacion =
	| "FORMULARIO_INCOMPLETO"
	| "SOLICITUD_REGISTRADA"
	| "FUENTE_RECHAZADA_TECNICA"
	| "FUENTE_RECHAZADA_PERTINENCIA"
	| "CASO_CONCILIACION_ASIGNADO"
	| "RESOLUCION_CONCILIACION"
	| "SOLICITUD_VALIDADA"
	| "DATOS_INSUFICIENTES"
	| "REQUERIMIENTO_EDICION"
	| "SOLICITUD_PUBLICADA"
	| "SUSCRIPCION_NUEVO_INFORME"
	| "NUEVA_FUENTE_DISPONIBLE"
	| "RECORDATORIO_VERIFICACION"
	| "BIENVENIDA"
	| "SOLICITUD_ROL_REGISTRADA"
	| "SOLICITUD_ROL_APROBADA"
	| "SOLICITUD_ROL_RECHAZADA";

export interface Notificacion {
	notificacion_id: string;
	tipo_evento: TipoEventoNotificacion;
	destinatario_rol: RolCodigo;
	destinatario_usuario_id: number | null;
	mensaje: string;
	solicitud_id: string | null;
	conciliacion_id: string | null;
	accion_url: string | null;
	leida: boolean;
	fecha_creacion: string;
	fecha_lectura: string | null;
	origen: OrigenDato;
}

export type OperacionAuditoria =
	| "crear"
	| "actualizar"
	| "eliminar"
	| "transicion"
	| "asignar"
	| "revocar"
	| "publicar"
	| "descargar";

export interface LogAuditoria {
	log_id: string;
	entidad_tipo: string;
	entidad_id: string;
	operacion: OperacionAuditoria;
	actor_rol: RolCodigo | "SIS-O";
	actor_usuario_id: number | null;
	justificacion: string | null;
	valores_anteriores: Record<string, unknown> | null;
	valores_nuevos: Record<string, unknown> | null;
	fecha: string;
	origen: OrigenDato;
}

export interface CatalogoItem {
	codigo: string;
	nombre: string;
	orden?: number;
	activo?: boolean;
	descripcion?: string;
	metadata?: Record<string, unknown>;
}

export interface Catalogos {
	tipos_fuente: CatalogoItem[];
	ejes_tematicos: CatalogoItem[];
	estados_solicitud: CatalogoItem[];
	tipos_protocolo: CatalogoItem[];
	periodicidades: CatalogoItem[];
	niveles_prioridad: CatalogoItem[];
	tipos_evento_notificacion: CatalogoItem[];
	estados_publicacion: CatalogoItem[];
	niveles_acceso_informe: CatalogoItem[];
	estados_recurso: CatalogoItem[];
	tipos_objetivo_suscripcion: CatalogoItem[];
	canales_notificacion: CatalogoItem[];
	frecuencias_suscripcion: CatalogoItem[];
	palabras_clave: CatalogoItem[];
}

export interface MockDatabase {
	seed_version: string;
	created_at: string;
	updated_at: string;
	roles: Rol[];
	permisos: Permiso[];
	rol_permisos: RolPermiso[];
	usuario_roles: UsuarioRol[];
	usuarios: UsuarioDemo[];
	perfiles_usuario: PerfilUsuario[];
	catalogos: Catalogos;
	solicitudes: Solicitud[];
	fuentes: Fuente[];
	historial_solicitud: HistorialSolicitud[];
	solicitudes_rol: SolicitudRol[];
	historial_solicitud_rol: HistorialSolicitudRol[];
	info_investigador_externo: InfoInvestigadorExterno[];
	notificaciones: Notificacion[];
	logs_auditoria: LogAuditoria[];
}

export type MockCollectionKey = {
	[K in keyof MockDatabase]: MockDatabase[K] extends unknown[] ? K : never;
}[keyof MockDatabase];

export interface MockSnapshot {
	version: number;
	seed_version: string;
	updated_at: string;
	database: MockDatabase;
}
