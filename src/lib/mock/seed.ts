/**
 * Deterministic demo seed.
 *
 * Everything is synthetic and stable: ids, dates and values do not depend on
 * the current time, so tests and role-by-role walks are reproducible.
 */

import { formatMockId } from "./ids";
import type {
	CatalogoItem,
	Catalogos,
	DiaSemanaCodigo,
	Fuente,
	HistorialSolicitud,
	HistorialSolicitudRol,
	InfoInvestigadorExterno,
	LogAuditoria,
	MockDatabase,
	Notificacion,
	PerfilUsuario,
	Permiso,
	PreferenciaNotificacionCodigo,
	Rol,
	RolCodigo,
	RolPermiso,
	Solicitud,
	SolicitudRol,
	UsuarioDemo,
	UsuarioRol,
} from "./types";

export const SEED_VERSION = "1.4.0";

const SEED_BASE_DATE = "2026-01-15T09:00:00.000Z";

function isoAt(hour: number, minute = 0): string {
	const date = new Date(SEED_BASE_DATE);
	date.setUTCHours(hour, minute, 0, 0);
	return date.toISOString();
}

function dayOffset(days: number, hour = 9, minute = 0): string {
	const date = new Date(SEED_BASE_DATE);
	date.setUTCDate(date.getUTCDate() + days);
	date.setUTCHours(hour, minute, 0, 0);
	return date.toISOString();
}

const ROLES: Rol[] = [
	{
		codigo: "ADM-S",
		nombre: "Administrador del Sistema",
		descripcion: "Administra la plataforma, las cuentas y la configuración general.",
		es_sistema: false,
		es_asignable: true,
		orden: 1,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "DIR-E",
		nombre: "Director Estratégico",
		descripcion: "Define prioridades estratégicas y arbitra conflictos de pertinencia.",
		es_sistema: false,
		es_asignable: true,
		orden: 2,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "ANA-S",
		nombre: "Analista Senior",
		descripcion: "Convierte datos validados en análisis, tableros y borradores.",
		es_sistema: false,
		es_asignable: true,
		orden: 3,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "GES-I",
		nombre: "Gestor de Información",
		descripcion: "Valida fuentes, normaliza metadatos y mantiene vocabularios.",
		es_sistema: false,
		es_asignable: true,
		orden: 4,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "ESP-T",
		nombre: "Especialista Temático",
		descripcion: "Detecta tendencias y coordina grupos de expertos y webinars.",
		es_sistema: false,
		es_asignable: true,
		orden: 5,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "COM-C",
		nombre: "Comunicador Científico",
		descripcion: "Revisa el rigor científico y publica informes y boletines.",
		es_sistema: false,
		es_asignable: true,
		orden: 6,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "INV-E",
		nombre: "Investigador Externo",
		descripcion: "Propone fuentes y solicita informes específicos.",
		es_sistema: false,
		es_asignable: true,
		orden: 7,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "USR-P",
		nombre: "Usuario Público",
		descripcion: "Consulta la información abierta del Observatorio.",
		es_sistema: true,
		es_asignable: false,
		orden: 8,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
	{
		codigo: "SIS-O",
		nombre: "Sistema (simulación)",
		descripcion: "Rol automático usado por el modo demo para avanzar estados.",
		es_sistema: true,
		es_asignable: false,
		orden: 9,
		activo: true,
		creado_en: dayOffset(-90),
		actualizado_en: dayOffset(-10),
	},
];

function permiso(
	recurso: string,
	accion: string,
	nombre: string,
	descripcion: string,
	modulo: string
): Permiso {
	return {
		codigo: `${recurso}:${accion}`,
		recurso,
		accion,
		nombre,
		descripcion,
		modulo,
	};
}

const PERMISOS: Permiso[] = [
	permiso(
		"solicitudes",
		"crear",
		"Crear y gestionar solicitudes",
		"Registrar, consultar y enviar solicitudes de información.",
		"M04"
	),
	permiso(
		"solicitudes",
		"cancelar",
		"Cancelar solicitudes",
		"Cancelar solicitudes en estado no final.",
		"M04"
	),
	permiso(
		"solicitudes",
		"validar",
		"Validar solicitudes",
		"Validar fuentes técnica y semánticamente.",
		"M05"
	),
	permiso(
		"conciliaciones",
		"resolver",
		"Resolver conciliaciones",
		"Arbitrar conflictos de pertinencia entre INV-E y GES-I.",
		"M05"
	),
	permiso(
		"solicitudes_rol",
		"resolver",
		"Resolver solicitudes de rol",
		"Aprobar o rechazar acreditaciones de Investigador Externo.",
		"M03"
	),
	permiso(
		"recurrencias",
		"consultar",
		"Consultar recurrencias",
		"Ver solicitudes recurrentes y reportes programados.",
		"M10"
	),
	permiso(
		"reportes",
		"programar",
		"Programar reportes",
		"Configurar, pausar o reanudar recurrencia de reportes.",
		"M10"
	),
	permiso(
		"fuentes",
		"gestionar",
		"Gestionar fuentes",
		"Crear, editar y mantener fuentes catalogadas.",
		"M06"
	),
	permiso(
		"cosechas",
		"consultar",
		"Consultar cosechas",
		"Ver ejecuciones y programaciones de cosecha.",
		"M07"
	),
	permiso(
		"metadatos",
		"consultar",
		"Consultar metadatos",
		"Explorar metadatos normalizados del Observatorio.",
		"M08"
	),
	permiso(
		"calidad",
		"consultar",
		"Consultar calidad del dato",
		"Supervisar indicadores y cobertura de calidad de metadatos.",
		"M08"
	),
	permiso(
		"analisis",
		"crear",
		"Crear análisis",
		"Ejecutar análisis y preparar insumos de informes.",
		"M08"
	),
	permiso(
		"dashboards",
		"consultar",
		"Consultar dashboards",
		"Acceder a tableros analíticos del Observatorio.",
		"M08"
	),
	permiso(
		"alertas",
		"consultar",
		"Consultar alertas",
		"Revisar alertas de anomalías y calidad.",
		"M08"
	),
	permiso(
		"informes",
		"consultar",
		"Consultar informes",
		"Acceder a la gestión y consulta de informes.",
		"M09"
	),
	permiso(
		"informes",
		"publicar",
		"Publicar informes",
		"Revisar, aprobar y publicar informes editoriales.",
		"M09"
	),
	permiso(
		"boletines",
		"gestionar",
		"Gestionar boletines",
		"Crear, editar y publicar boletines científicos.",
		"M09"
	),
	permiso(
		"prospectiva",
		"consultar",
		"Consultar prospectiva",
		"Ver estudios de prospectiva enviados o recibidos.",
		"M15"
	),
	permiso(
		"prospectiva",
		"crear",
		"Crear prospectiva",
		"Redactar y enviar prospectiva a Dirección.",
		"M15"
	),
	permiso(
		"grupos_expertos",
		"gestionar",
		"Gestionar grupos de expertos",
		"Administrar grupos temáticos de expertos.",
		"M15"
	),
	permiso(
		"webinars",
		"gestionar",
		"Gestionar webinars",
		"Organizar y publicar sesiones de webinars.",
		"M15"
	),
	permiso(
		"tendencias",
		"consultar",
		"Consultar tendencias",
		"Explorar tendencias emergentes sobre metadatos.",
		"M15"
	),
	permiso(
		"ranking",
		"consultar",
		"Consultar ranking",
		"Ver ranking agregado de tecnologías para Dirección.",
		"M08"
	),
	permiso(
		"auditoria",
		"consultar",
		"Consultar auditoría",
		"Ver el log de auditoría y el historial de entidades.",
		"M13"
	),
	permiso(
		"administracion",
		"acceder",
		"Acceder a administración",
		"Ingresar al espacio de administración de la plataforma.",
		"M14"
	),
	permiso(
		"roles",
		"gestionar",
		"Gestionar roles",
		"Crear, editar, activar/desactivar roles y asignar usuarios.",
		"M02"
	),
	permiso(
		"permisos",
		"consultar",
		"Consultar permisos",
		"Consultar el catálogo y la matriz de permisos atómicos.",
		"M02"
	),
	permiso(
		"usuarios",
		"gestionar",
		"Gestionar usuarios",
		"Crear usuarios y administrar sus asignaciones de rol.",
		"M14"
	),
	permiso(
		"catalogos",
		"gestionar",
		"Gestionar catálogos",
		"Mantener datos maestros y catálogos del sistema.",
		"M17"
	),
	permiso(
		"suscripciones",
		"gestionar",
		"Gestionar suscripciones",
		"Administrar suscripciones propias.",
		"M12"
	),
];

const ROLE_PERMISSIONS: Record<RolCodigo, string[]> = {
	"ADM-S": PERMISOS.map((item) => item.codigo),
	"DIR-E": [
		"conciliaciones:resolver",
		"solicitudes_rol:resolver",
		"metadatos:consultar",
		"informes:consultar",
		"prospectiva:consultar",
		"ranking:consultar",
		"auditoria:consultar",
	],
	"ANA-S": [
		"recurrencias:consultar",
		"reportes:programar",
		"metadatos:consultar",
		"calidad:consultar",
		"analisis:crear",
		"dashboards:consultar",
		"alertas:consultar",
		"informes:consultar",
	],
	"GES-I": [
		"solicitudes:validar",
		"recurrencias:consultar",
		"fuentes:gestionar",
		"cosechas:consultar",
		"metadatos:consultar",
		"calidad:consultar",
		"alertas:consultar",
	],
	"ESP-T": [
		"metadatos:consultar",
		"dashboards:consultar",
		"prospectiva:consultar",
		"prospectiva:crear",
		"grupos_expertos:gestionar",
		"webinars:gestionar",
		"tendencias:consultar",
	],
	"COM-C": ["informes:consultar", "informes:publicar", "boletines:gestionar"],
	"INV-E": [
		"solicitudes:crear",
		"solicitudes:cancelar",
		"recurrencias:consultar",
		"reportes:programar",
		"informes:consultar",
		"suscripciones:gestionar",
	],
	"USR-P": ["suscripciones:gestionar"],
	"SIS-O": [],
};

function usuario(
	usuarioId: number,
	username: string,
	nombres: string,
	apellidos: string,
	roles: RolCodigo[]
): UsuarioDemo {
	return {
		usuario_id: usuarioId,
		nombre_usuario: username,
		correo_electronico: `${username}@observatorio.test`,
		nombres,
		apellidos,
		roles,
		es_staff: roles.includes("ADM-S"),
		activo: true,
		origen: "seed",
		creado_en: dayOffset(-30),
		actualizado_en: dayOffset(-1),
	};
}

const USUARIOS: UsuarioDemo[] = [
	usuario(1, "demo.admin", "Ada", "Administradora", ["ADM-S"]),
	usuario(2, "demo.direccion", "Diego", "Dirección", ["DIR-E"]),
	usuario(3, "demo.analisis", "Ana", "Analista", ["ANA-S"]),
	usuario(4, "demo.gestion", "Gema", "Gestora", ["GES-I"]),
	usuario(5, "demo.especialista", "Eva", "Especialista", ["ESP-T"]),
	usuario(6, "demo.comunicacion", "Carla", "Comunicadora", ["COM-C"]),
	usuario(7, "demo.investigador", "Iván", "Investigador", ["INV-E"]),
	usuario(8, "demo.publico", "Paula", "Pública", ["USR-P"]),
	usuario(9, "demo.multirrol", "Marta", "Multirrol", ["INV-E", "ESP-T", "USR-P"]),
];

function perfilUsuario(
	usuarioId: number,
	overrides: Partial<
		Pick<
			PerfilUsuario,
			| "telefono"
			| "fecha_nacimiento"
			| "direccion"
			| "foto"
			| "preferencia_notificacion"
			| "digest_dia_semana"
			| "digest_hora"
			| "acepta_emails"
		>
	> = {}
): PerfilUsuario {
	const preferencia: PreferenciaNotificacionCodigo =
		overrides.preferencia_notificacion ?? "inmediata";
	const digestDia: DiaSemanaCodigo | null =
		overrides.digest_dia_semana !== undefined
			? overrides.digest_dia_semana
			: preferencia === "semanal"
				? "lunes"
				: null;
	const digestHora: string | null =
		overrides.digest_hora !== undefined
			? overrides.digest_hora
			: preferencia === "diaria" || preferencia === "semanal"
				? "08:00"
				: null;

	return {
		perfil_usuario_id: usuarioId,
		usuario_id: usuarioId,
		telefono: overrides.telefono ?? `+53 7 830 010${usuarioId}`,
		fecha_nacimiento: overrides.fecha_nacimiento ?? `198${usuarioId}-05-1${usuarioId}`,
		direccion: overrides.direccion ?? "Av. Salvador Allende #666, Centro Habana, La Habana",
		foto: overrides.foto ?? null,
		preferencia_notificacion: preferencia,
		digest_dia_semana: digestDia,
		digest_hora: digestHora,
		acepta_emails: overrides.acepta_emails ?? true,
		creado_en: dayOffset(-30),
		actualizado_en: dayOffset(-1),
	};
}

const PERFILES_USUARIO: PerfilUsuario[] = [
	perfilUsuario(1, { preferencia_notificacion: "inmediata", acepta_emails: true }),
	perfilUsuario(2, {
		preferencia_notificacion: "semanal",
		digest_dia_semana: "lunes",
		digest_hora: "08:30",
		acepta_emails: true,
	}),
	perfilUsuario(3, {
		preferencia_notificacion: "diaria",
		digest_dia_semana: null,
		digest_hora: "09:00",
		acepta_emails: true,
	}),
	perfilUsuario(4, { preferencia_notificacion: "inmediata", acepta_emails: true }),
	perfilUsuario(5, {
		preferencia_notificacion: "semanal",
		digest_dia_semana: "miercoles",
		digest_hora: "10:00",
		acepta_emails: true,
	}),
	perfilUsuario(6, {
		preferencia_notificacion: "diaria",
		digest_dia_semana: null,
		digest_hora: "08:00",
		acepta_emails: true,
	}),
	perfilUsuario(7, { preferencia_notificacion: "inmediata", acepta_emails: true }),
	perfilUsuario(8, {
		preferencia_notificacion: "semanal",
		digest_dia_semana: "viernes",
		digest_hora: "14:00",
		acepta_emails: false,
	}),
	perfilUsuario(9, {
		preferencia_notificacion: "diaria",
		digest_dia_semana: null,
		digest_hora: "08:00",
		acepta_emails: true,
	}),
];

const ESTADOS_SOLICITUD: CatalogoItem[] = [
	["REGISTRADA", "Registrada", 1, "GES-I", false, false, false],
	["EN_VALIDACION_TECNICA", "En validación técnica", 2, "GES-I", false, false, false],
	[
		"PENDIENTE_DECISION_INV_E_TECNICA",
		"Pendiente decisión INV-E (técnica)",
		3,
		"INV-E",
		false,
		true,
		false,
	],
	["EN_VALIDACION_SEMANTICA", "En validación semántica", 4, "GES-I", false, false, false],
	[
		"PENDIENTE_DECISION_INV_E_PERTINENCIA",
		"Pendiente decisión INV-E (pertinencia)",
		5,
		"INV-E",
		false,
		true,
		false,
	],
	["EN_CONCILIACION", "En conciliación", 6, "DIR-E", false, true, false],
	["VALIDADA_ALMACENADA", "Validada y almacenada", 7, "GES-I", false, false, false],
	["EN_COSECHA", "En cosecha", 8, "SIS-O", true, false, false],
	["EN_NORMALIZACION_METADATOS", "En normalización de metadatos", 9, "SIS-O", true, false, false],
	["SIN_FUENTES_VALIDAS", "Sin fuentes válidas", 10, "INV-E", false, true, false],
	["EN_ANALISIS", "En análisis", 11, "ANA-S", false, false, false],
	["EN_REVISION_EDITORIAL", "En revisión editorial", 12, "COM-C", false, true, false],
	["PUBLICADA", "Publicada", 13, "—", false, false, true],
	["CANCELADA", "Cancelada", 14, "—", false, false, true],
	["EXPIRADA", "Expirada", 15, "SIS-O", true, false, true],
	["RECURRENTE_ACTIVA", "Recurrente activa", 16, "SIS-O", true, false, false],
	[
		"PENDIENTE_CONFIRMACION_FUENTES_GES_I",
		"Pendiente confirmación de fuentes (GES-I)",
		17,
		"INV-E",
		false,
		true,
		false,
	],
].map(([codigo, nombre, orden, actor, automatico, requiereAccion, esFinal]) => ({
	codigo: codigo as string,
	nombre: nombre as string,
	orden: orden as number,
	activo: true,
	metadata: {
		actor_responsable: actor as string,
		automatico: automatico as boolean,
		requiere_accion: requiereAccion as boolean,
		es_final: esFinal as boolean,
	},
}));

const TIPOS_FUENTE: CatalogoItem[] = [
	{ codigo: "personas", nombre: "Personas", orden: 1 },
	{ codigo: "patentes", nombre: "Patentes", orden: 2 },
	{ codigo: "proyectos", nombre: "Proyectos", orden: 3 },
	{ codigo: "financiamientos", nombre: "Financiamientos", orden: 4 },
	{ codigo: "publicaciones", nombre: "Publicaciones", orden: 5 },
	{ codigo: "organizaciones", nombre: "Organizaciones", orden: 6 },
	{ codigo: "productos", nombre: "Productos", orden: 7 },
	{ codigo: "eventos", nombre: "Eventos", orden: 8 },
].map((item) => ({ ...item, activo: true }));

const EJES_TEMATICOS: CatalogoItem[] = [
	"Salud",
	"Agroalimentario",
	"Energía",
	"Medio Ambiente",
	"Tecnologías de la Información",
	"Educación",
	"Industria",
	"Sociedad",
	"Biotecnología",
].map((nombre, index) => ({
	codigo: nombre.toLowerCase().replace(/\s+/g, "-"),
	nombre,
	orden: index + 1,
	activo: true,
}));

const TIPOS_PROTOCOLO: CatalogoItem[] = [
	{
		codigo: "sin_protocolo",
		nombre: "Sin protocolo",
		activo: true,
		metadata: { soporta_paginacion: false },
	},
	{ codigo: "oaipmh", nombre: "OAI-PMH", activo: true, metadata: { soporta_paginacion: true } },
	{ codigo: "oaiore", nombre: "OAI-ORE", activo: true, metadata: { soporta_paginacion: false } },
	{ codigo: "api", nombre: "API", activo: true, metadata: { soporta_paginacion: true } },
	{ codigo: "rss", nombre: "RSS", activo: true, metadata: { soporta_paginacion: false } },
	{ codigo: "sparql", nombre: "SPARQL", activo: true, metadata: { soporta_paginacion: true } },
	{ codigo: "z3950", nombre: "Z39.50", activo: true, metadata: { soporta_paginacion: true } },
];

const PERIODICIDADES: CatalogoItem[] = [
	{ codigo: "unica", nombre: "Única", orden: 1, activo: true, metadata: { dias: 0 } },
	{ codigo: "diaria", nombre: "Diaria", orden: 2, activo: true, metadata: { dias: 1 } },
	{ codigo: "semanal", nombre: "Semanal", orden: 3, activo: true, metadata: { dias: 7 } },
	{ codigo: "quincenal", nombre: "Quincenal", orden: 4, activo: true, metadata: { dias: 15 } },
	{ codigo: "mensual", nombre: "Mensual", orden: 5, activo: true, metadata: { dias: 30 } },
	{ codigo: "trimestral", nombre: "Trimestral", orden: 6, activo: true, metadata: { dias: 90 } },
	{
		codigo: "cuatrimestral",
		nombre: "Cuatrimestral",
		orden: 7,
		activo: true,
		metadata: { dias: 120 },
	},
	{ codigo: "semestral", nombre: "Semestral", orden: 8, activo: true, metadata: { dias: 180 } },
	{ codigo: "anual", nombre: "Anual", orden: 9, activo: true, metadata: { dias: 360 } },
];

const NIVELES_PRIORIDAD: CatalogoItem[] = [
	{ codigo: "baja", nombre: "Baja", orden: 1, activo: true },
	{ codigo: "media", nombre: "Media", orden: 2, activo: true },
	{ codigo: "alta", nombre: "Alta", orden: 3, activo: true },
];

const TIPOS_EVENTO: CatalogoItem[] = [
	"FORMULARIO_INCOMPLETO",
	"SOLICITUD_REGISTRADA",
	"FUENTE_RECHAZADA_TECNICA",
	"FUENTE_RECHAZADA_PERTINENCIA",
	"CASO_CONCILIACION_ASIGNADO",
	"RESOLUCION_CONCILIACION",
	"SOLICITUD_VALIDADA",
	"DATOS_INSUFICIENTES",
	"REQUERIMIENTO_EDICION",
	"SOLICITUD_PUBLICADA",
	"SUSCRIPCION_NUEVO_INFORME",
	"NUEVA_FUENTE_DISPONIBLE",
	"RECORDATORIO_VERIFICACION",
	"BIENVENIDA",
	"SOLICITUD_ROL_REGISTRADA",
	"SOLICITUD_ROL_APROBADA",
	"SOLICITUD_ROL_RECHAZADA",
].map((codigo, index) => ({ codigo, nombre: codigo, orden: index + 1, activo: true }));

const ESTADOS_PUBLICACION: CatalogoItem[] = [
	{ codigo: "borrador", nombre: "Borrador", orden: 1, activo: true, metadata: { es_final: false } },
	{
		codigo: "en_revision",
		nombre: "En revisión",
		orden: 2,
		activo: true,
		metadata: { es_final: false },
	},
	{ codigo: "aprobado", nombre: "Aprobado", orden: 3, activo: true, metadata: { es_final: false } },
	{
		codigo: "publicado",
		nombre: "Publicado",
		orden: 4,
		activo: true,
		metadata: { es_final: true },
	},
	{
		codigo: "archivado",
		nombre: "Archivado",
		orden: 5,
		activo: true,
		metadata: { es_final: true },
	},
];

const NIVELES_ACCESO: CatalogoItem[] = [
	{ codigo: "interno", nombre: "Interno", orden: 1, activo: true },
	{ codigo: "cliente", nombre: "Cliente", orden: 2, activo: true },
	{ codigo: "embargado", nombre: "Embargado", orden: 3, activo: true },
	{ codigo: "publico", nombre: "Público", orden: 4, activo: true },
];

const ESTADOS_RECURSO: CatalogoItem[] = [
	{
		codigo: "activa",
		nombre: "Activa",
		orden: 1,
		activo: true,
		metadata: { permite_cosecha: true },
	},
	{
		codigo: "inactiva",
		nombre: "Inactiva",
		orden: 2,
		activo: true,
		metadata: { permite_cosecha: false },
	},
	{
		codigo: "obsoleta",
		nombre: "Obsoleta",
		orden: 3,
		activo: true,
		metadata: { permite_cosecha: false },
	},
	{
		codigo: "suspendida",
		nombre: "Suspendida",
		orden: 4,
		activo: true,
		metadata: { permite_cosecha: false },
	},
];

const TIPOS_OBJETIVO_SUSCRIPCION: CatalogoItem[] = [
	{
		codigo: "eje",
		nombre: "Eje temático",
		orden: 1,
		activo: true,
		metadata: { campo: "eje_tematico" },
	},
	{
		codigo: "palabra_clave",
		nombre: "Palabra clave",
		orden: 2,
		activo: true,
		metadata: { campo: "palabra_clave" },
	},
	{
		codigo: "tipo_fuente",
		nombre: "Tipo de fuente",
		orden: 3,
		activo: true,
		metadata: { campo: "tipo_fuente" },
	},
];

const CANALES_NOTIFICACION: CatalogoItem[] = [
	{ codigo: "email", nombre: "Correo electrónico", orden: 1, activo: true },
	{ codigo: "panel", nombre: "Panel", orden: 2, activo: true },
];

const FRECUENCIAS_SUSCRIPCION: CatalogoItem[] = [
	{ codigo: "inmediata", nombre: "Inmediata", orden: 1, activo: true, metadata: { dias: 0 } },
	{ codigo: "diaria", nombre: "Diaria", orden: 2, activo: true, metadata: { dias: 1 } },
	{ codigo: "semanal", nombre: "Semanal", orden: 3, activo: true, metadata: { dias: 7 } },
	{ codigo: "mensual", nombre: "Mensual", orden: 4, activo: true, metadata: { dias: 30 } },
];

const PALABRAS_CLAVE: CatalogoItem[] = [
	"inteligencia artificial",
	"biotecnología",
	"energías renovables",
	"ciberseguridad",
	"cambio climático",
	"transformación digital",
	"salud pública",
	"agrotecnología",
	"nanotecnología",
	"semiconductores",
].map((nombre, index) => ({
	codigo: nombre.toLowerCase().replace(/\s+/g, "-"),
	nombre,
	orden: index + 1,
	activo: true,
}));

const CATALOGOS: Catalogos = {
	tipos_fuente: TIPOS_FUENTE,
	ejes_tematicos: EJES_TEMATICOS,
	estados_solicitud: ESTADOS_SOLICITUD,
	tipos_protocolo: TIPOS_PROTOCOLO,
	periodicidades: PERIODICIDADES,
	niveles_prioridad: NIVELES_PRIORIDAD,
	tipos_evento_notificacion: TIPOS_EVENTO,
	estados_publicacion: ESTADOS_PUBLICACION,
	niveles_acceso_informe: NIVELES_ACCESO,
	estados_recurso: ESTADOS_RECURSO,
	tipos_objetivo_suscripcion: TIPOS_OBJETIVO_SUSCRIPCION,
	canales_notificacion: CANALES_NOTIFICACION,
	frecuencias_suscripcion: FRECUENCIAS_SUSCRIPCION,
	palabras_clave: PALABRAS_CLAVE,
};

const SOLICITUDES: Solicitud[] = [
	{
		solicitud_id: formatMockId("SOL", 1),
		titulo: "Vigilancia de patentes en biotecnología",
		descripcion: "Seguimiento de patentes cubanas en el sector biotecnológico.",
		estado: "REGISTRADA",
		prioridad: "alta",
		eje_tematico: "biotecnologia",
		periodicidad: "mensual",
		solicitante_usuario_id: 7,
		acciones_pendientes: ["enviar", "cancelar"],
		es_recurrente: true,
		creado_en: dayOffset(-2),
		actualizado_en: dayOffset(-2),
		creado_por: "INV-E",
	},
	{
		solicitud_id: formatMockId("SOL", 2),
		titulo: "Producción científica en energía renovable",
		descripcion: "Artículos y proyectos sobre energía solar y eólica.",
		estado: "EN_VALIDACION_TECNICA",
		prioridad: "media",
		eje_tematico: "energia",
		periodicidad: "unica",
		solicitante_usuario_id: 7,
		acciones_pendientes: ["validar_tecnica", "cancelar"],
		es_recurrente: false,
		creado_en: dayOffset(-5),
		actualizado_en: dayOffset(-4),
		creado_por: "INV-E",
	},
	{
		solicitud_id: formatMockId("SOL", 3),
		titulo: "Tendencias en tecnologías de la información",
		descripcion: "Análisis de publicaciones y eventos del sector TIC.",
		estado: "EN_ANALISIS",
		prioridad: "media",
		eje_tematico: "tecnologias-de-la-informacion",
		periodicidad: "trimestral",
		solicitante_usuario_id: 9,
		acciones_pendientes: ["enviar_revision", "cancelar"],
		es_recurrente: true,
		creado_en: dayOffset(-20),
		actualizado_en: dayOffset(-1),
		creado_por: "INV-E",
	},
	{
		solicitud_id: formatMockId("SOL", 4),
		titulo: "Mapa de capacidades en salud",
		descripcion: "Informe publicado sobre capacidades del sistema de salud.",
		estado: "PUBLICADA",
		prioridad: "alta",
		eje_tematico: "salud",
		periodicidad: "unica",
		solicitante_usuario_id: 9,
		acciones_pendientes: [],
		es_recurrente: false,
		creado_en: dayOffset(-60),
		actualizado_en: dayOffset(-10),
		creado_por: "INV-E",
	},
];

const FUENTES: Fuente[] = [
	{
		fuente_id: formatMockId("FUE", 1),
		nombre: "Repositorio institucional de patentes",
		tipo_fuente: "patentes",
		protocolo: "oaipmh",
		url: "https://patentes.observatorio.test/oai",
		estado: "activa",
		es_preliminar: false,
		permite_cosecha: true,
		creado_en: dayOffset(-120),
		actualizado_en: dayOffset(-5),
		creado_por: "GES-I",
	},
	{
		fuente_id: formatMockId("FUE", 2),
		nombre: "Portal de publicaciones científicas",
		tipo_fuente: "publicaciones",
		protocolo: "api",
		url: "https://publicaciones.observatorio.test/api",
		estado: "activa",
		es_preliminar: false,
		permite_cosecha: true,
		creado_en: dayOffset(-110),
		actualizado_en: dayOffset(-3),
		creado_por: "GES-I",
	},
	{
		fuente_id: formatMockId("FUE", 3),
		nombre: "Catálogo de proyectos (histórico)",
		tipo_fuente: "proyectos",
		protocolo: "sin_protocolo",
		url: "https://proyectos-antiguos.observatorio.test",
		estado: "obsoleta",
		es_preliminar: false,
		permite_cosecha: false,
		creado_en: dayOffset(-400),
		actualizado_en: dayOffset(-200),
		creado_por: "GES-I",
	},
	{
		fuente_id: formatMockId("FUE", 4),
		nombre: "Fuente preliminar de investigador",
		tipo_fuente: "eventos",
		protocolo: "rss",
		url: "https://eventos.observatorio.test/rss",
		estado: "inactiva",
		es_preliminar: true,
		permite_cosecha: false,
		creado_en: dayOffset(-15),
		actualizado_en: dayOffset(-15),
		creado_por: "INV-E",
	},
];

const HISTORIAL: HistorialSolicitud[] = [
	{
		historial_id: formatMockId("HIS", 1),
		solicitud_id: formatMockId("SOL", 1),
		estado_anterior: null,
		estado_nuevo: "REGISTRADA",
		actor: "INV-E",
		motivo: "Solicitud creada y enviada.",
		fecha: dayOffset(-2),
		origen: "seed",
	},
	{
		historial_id: formatMockId("HIS", 2),
		solicitud_id: formatMockId("SOL", 2),
		estado_anterior: null,
		estado_nuevo: "REGISTRADA",
		actor: "INV-E",
		motivo: "Solicitud creada y enviada.",
		fecha: dayOffset(-5),
		origen: "seed",
	},
	{
		historial_id: formatMockId("HIS", 3),
		solicitud_id: formatMockId("SOL", 2),
		estado_anterior: "REGISTRADA",
		estado_nuevo: "EN_VALIDACION_TECNICA",
		actor: "SIS-O",
		motivo: "Envío automático a validación técnica.",
		fecha: dayOffset(-4),
		origen: "seed",
	},
	{
		historial_id: formatMockId("HIS", 4),
		solicitud_id: formatMockId("SOL", 3),
		estado_anterior: "EN_NORMALIZACION_METADATOS",
		estado_nuevo: "EN_ANALISIS",
		actor: "SIS-O",
		motivo: "Metadatos normalizados y deduplicados.",
		fecha: dayOffset(-1),
		origen: "seed",
	},
	{
		historial_id: formatMockId("HIS", 5),
		solicitud_id: formatMockId("SOL", 4),
		estado_anterior: "EN_REVISION_EDITORIAL",
		estado_nuevo: "PUBLICADA",
		actor: "COM-C",
		motivo: "Informe aprobado y publicado.",
		fecha: dayOffset(-10),
		origen: "seed",
	},
];

const SOLICITUDES_ROL: SolicitudRol[] = [
	{
		solicitud_rol_id: formatMockId("SR", 1),
		usuario_id: 8,
		nombre_usuario: "demo.publico",
		correo_electronico: "demo.publico@observatorio.test",
		nombres: "Paula",
		apellidos: "Pública",
		rol_solicitante: "USR-P",
		institucion: "Centro de Investigaciones Sociales",
		grado_academico: "Licenciatura",
		area_interes: "Política científica",
		motivacion:
			"Colaborar con el Observatorio aportando fuentes sobre política científica y seguir sus informes.",
		estado: "RECHAZADA",
		fecha_solicitud: dayOffset(-18),
		fecha_actualizacion: dayOffset(-15),
		revisor_usuario_id: 2,
		revisor_rol: "DIR-E",
		revisor_nombre: "Diego Dirección",
		fecha_revision: dayOffset(-15),
		solicitud_aprobada_por: null,
		fecha_aprobacion: null,
		observaciones:
			"La documentación adjunta no permite verificar el vínculo institucional. Puede volver a solicitar con la documentación completa.",
		origen: "seed",
	},
	{
		solicitud_rol_id: formatMockId("SR", 2),
		usuario_id: 8,
		nombre_usuario: "demo.publico",
		correo_electronico: "demo.publico@observatorio.test",
		nombres: "Paula",
		apellidos: "Pública",
		rol_solicitante: "USR-P",
		institucion: "Universidad de La Habana",
		grado_academico: "Máster",
		area_interes: "Energía",
		motivacion:
			"Investigo transición energética y quiero proponer fuentes académicas para el Observatorio.",
		estado: "PENDIENTE",
		fecha_solicitud: dayOffset(-2),
		fecha_actualizacion: dayOffset(-2),
		revisor_usuario_id: null,
		revisor_rol: null,
		revisor_nombre: null,
		fecha_revision: null,
		solicitud_aprobada_por: null,
		fecha_aprobacion: null,
		observaciones: null,
		origen: "seed",
	},
];

const HISTORIAL_SOLICITUD_ROL: HistorialSolicitudRol[] = [
	{
		historial_solicitud_rol_id: formatMockId("HSR", 1),
		solicitud_rol_id: formatMockId("SR", 1),
		estado_anterior: null,
		estado_nuevo: "PENDIENTE",
		actor_rol: "USR-P",
		actor_usuario_id: 8,
		motivo: "Solicitud de acreditación INV-E registrada.",
		fecha: dayOffset(-18),
		origen: "seed",
	},
	{
		historial_solicitud_rol_id: formatMockId("HSR", 2),
		solicitud_rol_id: formatMockId("SR", 1),
		estado_anterior: "PENDIENTE",
		estado_nuevo: "RECHAZADA",
		actor_rol: "DIR-E",
		actor_usuario_id: 2,
		motivo: "Documentación insuficiente para verificar el vínculo institucional.",
		fecha: dayOffset(-15),
		origen: "seed",
	},
	{
		historial_solicitud_rol_id: formatMockId("HSR", 3),
		solicitud_rol_id: formatMockId("SR", 2),
		estado_anterior: null,
		estado_nuevo: "PENDIENTE",
		actor_rol: "USR-P",
		actor_usuario_id: 8,
		motivo: "Solicitud de acreditación INV-E registrada.",
		fecha: dayOffset(-2),
		origen: "seed",
	},
];

const INFO_INVESTIGADOR_EXTERNO: InfoInvestigadorExterno[] = [];

const NOTIFICACIONES: Notificacion[] = [
	{
		notificacion_id: formatMockId("NOT", 1),
		tipo_evento: "SOLICITUD_REGISTRADA",
		destinatario_rol: "GES-I",
		destinatario_usuario_id: 4,
		mensaje: "Nueva solicitud registrada para validación técnica.",
		solicitud_id: formatMockId("SOL", 1),
		conciliacion_id: null,
		accion_url: "/panel/validacion/SOL-0001",
		leida: false,
		fecha_creacion: dayOffset(-2),
		fecha_lectura: null,
		origen: "seed",
	},
	{
		notificacion_id: formatMockId("NOT", 2),
		tipo_evento: "FUENTE_RECHAZADA_TECNICA",
		destinatario_rol: "INV-E",
		destinatario_usuario_id: 7,
		mensaje: "Una fuente no pasó la validación técnica.",
		solicitud_id: formatMockId("SOL", 2),
		conciliacion_id: null,
		accion_url: "/panel/solicitudes/SOL-0002",
		leida: false,
		fecha_creacion: dayOffset(-3),
		fecha_lectura: null,
		origen: "seed",
	},
	{
		notificacion_id: formatMockId("NOT", 3),
		tipo_evento: "SOLICITUD_PUBLICADA",
		destinatario_rol: "INV-E",
		destinatario_usuario_id: 9,
		mensaje: "Tu informe está disponible.",
		solicitud_id: formatMockId("SOL", 4),
		conciliacion_id: null,
		accion_url: "/panel/solicitudes/SOL-0004",
		leida: true,
		fecha_creacion: dayOffset(-10),
		fecha_lectura: dayOffset(-9),
		origen: "seed",
	},
	{
		notificacion_id: formatMockId("NOT", 4),
		tipo_evento: "REQUERIMIENTO_EDICION",
		destinatario_rol: "ANA-S",
		destinatario_usuario_id: 3,
		mensaje: "El comunicador solicitó ajustes al informe.",
		solicitud_id: null,
		conciliacion_id: null,
		accion_url: "/panel/informes",
		leida: false,
		fecha_creacion: dayOffset(-1),
		fecha_lectura: null,
		origen: "seed",
	},
	{
		notificacion_id: formatMockId("NOT", 5),
		tipo_evento: "SOLICITUD_ROL_REGISTRADA",
		destinatario_rol: "DIR-E",
		destinatario_usuario_id: 2,
		mensaje: "Nueva solicitud de acreditación INV-E pendiente de revisión.",
		solicitud_id: null,
		conciliacion_id: null,
		accion_url: `/panel/solicitudes-rol/${formatMockId("SR", 2)}`,
		leida: false,
		fecha_creacion: dayOffset(-2),
		fecha_lectura: null,
		origen: "seed",
	},
];

const LOGS_AUDITORIA: LogAuditoria[] = [
	{
		log_id: formatMockId("AUD", 1),
		entidad_tipo: "fuente",
		entidad_id: formatMockId("FUE", 1),
		operacion: "crear",
		actor_rol: "GES-I",
		actor_usuario_id: 4,
		justificacion: null,
		valores_anteriores: null,
		valores_nuevos: { nombre: "Repositorio institucional de patentes" },
		fecha: dayOffset(-120),
		origen: "seed",
	},
	{
		log_id: formatMockId("AUD", 2),
		entidad_tipo: "solicitud",
		entidad_id: formatMockId("SOL", 4),
		operacion: "publicar",
		actor_rol: "COM-C",
		actor_usuario_id: 6,
		justificacion: "Informe aprobado por revisión editorial.",
		valores_anteriores: { estado: "EN_REVISION_EDITORIAL" },
		valores_nuevos: { estado: "PUBLICADA" },
		fecha: dayOffset(-10),
		origen: "seed",
	},
	{
		log_id: formatMockId("AUD", 3),
		entidad_tipo: "usuario",
		entidad_id: "9",
		operacion: "asignar",
		actor_rol: "ADM-S",
		actor_usuario_id: 1,
		justificacion: "Usuario de prueba multirol para recorridos de demo.",
		valores_anteriores: { roles: ["INV-E"] },
		valores_nuevos: { roles: ["INV-E", "ESP-T", "USR-P"] },
		fecha: dayOffset(-7),
		origen: "seed",
	},
];

function rolPermisos(): RolPermiso[] {
	return ROLES.flatMap((rol) =>
		(ROLE_PERMISSIONS[rol.codigo as RolCodigo] ?? []).map((permiso) => ({
			rol: rol.codigo,
			permiso,
		}))
	);
}

function seedUsuarioRoles(): UsuarioRol[] {
	const assignments: UsuarioRol[] = [];
	let seq = 1;

	for (const item of USUARIOS) {
		for (const rolCodigo of item.roles) {
			if (rolCodigo === "USR-P" || rolCodigo === "SIS-O") {
				continue;
			}
			assignments.push({
				usuario_rol_id: formatMockId("UROL", seq++),
				usuario_id: item.usuario_id,
				rol_codigo: rolCodigo,
				activo: true,
				fecha_asignacion: dayOffset(-25 + seq),
				fecha_vencimiento: null,
				fecha_revocacion: null,
				motivo_asignacion: "Asignación inicial de semilla del Observatorio.",
				motivo_revocacion: null,
				asignado_por_id: 1,
				revocado_por_id: null,
				es_suplencia: false,
				rol_suplido_codigo: null,
				origen: "seed",
			});
		}
	}

	// Historical revoked assignment to demonstrate RN-03 (history is never deleted)
	assignments.push({
		usuario_rol_id: formatMockId("UROL", seq++),
		usuario_id: 3,
		rol_codigo: "GES-I",
		activo: false,
		fecha_asignacion: dayOffset(-60),
		fecha_vencimiento: dayOffset(-30),
		fecha_revocacion: dayOffset(-30),
		motivo_asignacion: "Suplencia temporal de validación técnica.",
		motivo_revocacion: "Finalización del periodo de suplencia.",
		asignado_por_id: 1,
		revocado_por_id: 1,
		es_suplencia: true,
		rol_suplido_codigo: "GES-I",
		origen: "seed",
	});

	return assignments;
}

export function createSeedDatabase(): MockDatabase {
	return {
		seed_version: SEED_VERSION,
		created_at: isoAt(8),
		updated_at: isoAt(8),
		roles: ROLES.map((rol) => ({ ...rol })),
		permisos: PERMISOS.map((permiso) => ({ ...permiso })),
		rol_permisos: rolPermisos(),
		usuario_roles: seedUsuarioRoles(),
		usuarios: USUARIOS.map((item) => ({ ...item, roles: [...item.roles] })),
		perfiles_usuario: PERFILES_USUARIO.map((item) => ({ ...item })),
		catalogos: cloneCatalogos(CATALOGOS),
		solicitudes: SOLICITUDES.map((item) => ({
			...item,
			acciones_pendientes: [...item.acciones_pendientes],
		})),
		fuentes: FUENTES.map((item) => ({ ...item })),
		historial_solicitud: HISTORIAL.map((item) => ({ ...item })),
		solicitudes_rol: SOLICITUDES_ROL.map((item) => ({ ...item })),
		historial_solicitud_rol: HISTORIAL_SOLICITUD_ROL.map((item) => ({ ...item })),
		info_investigador_externo: INFO_INVESTIGADOR_EXTERNO.map((item) => ({ ...item })),
		notificaciones: NOTIFICACIONES.map((item) => ({ ...item })),
		logs_auditoria: LOGS_AUDITORIA.map((item) => ({
			...item,
			valores_anteriores: item.valores_anteriores ? { ...item.valores_anteriores } : null,
			valores_nuevos: item.valores_nuevos ? { ...item.valores_nuevos } : null,
		})),
	};
}

function cloneCatalogos(catalogos: Catalogos): Catalogos {
	return Object.fromEntries(
		Object.entries(catalogos).map(([key, items]) => [
			key,
			items.map((item: CatalogoItem) => ({
				...item,
				metadata: item.metadata ? { ...item.metadata } : undefined,
			})),
		])
	) as unknown as Catalogos;
}
