import type { MockDatabase } from "@/lib/mock";

import type { WorkspaceRole, WorkspaceSummary } from "../types";

const ACTIVE_ESTADOS = new Set([
	"REGISTRADA",
	"EN_VALIDACION_TECNICA",
	"PENDIENTE_DECISION_INV_E_TECNICA",
	"EN_VALIDACION_SEMANTICA",
	"PENDIENTE_DECISION_INV_E_PERTINENCIA",
	"EN_CONCILIACION",
	"VALIDADA_ALMACENADA",
	"EN_COSECHA",
	"EN_NORMALIZACION_METADATOS",
	"SIN_FUENTES_VALIDAS",
	"EN_ANALISIS",
	"EN_REVISION_EDITORIAL",
	"PENDIENTE_CONFIRMACION_FUENTES_GES_I",
]);

/**
 * Aggregates the mock snapshot into the counters the adaptive panel shows.
 * No formulas are invented: counters are direct counts of seeded/created data.
 */
export function summarizeDatabase(database: MockDatabase, role: WorkspaceRole): WorkspaceSummary {
	const solicitudes = database.solicitudes;
	const countByEstado = (...estados: string[]) =>
		solicitudes.filter((item) => estados.includes(item.estado)).length;

	const notificaciones = database.notificaciones.filter((item) => item.destinatario_rol === role);

	return {
		solicitudes: {
			total: solicitudes.length,
			activas: solicitudes.filter((item) => ACTIVE_ESTADOS.has(item.estado)).length,
			publicadas: countByEstado("PUBLICADA"),
			registradas: countByEstado("REGISTRADA"),
			enValidacion: countByEstado(
				"EN_VALIDACION_TECNICA",
				"PENDIENTE_DECISION_INV_E_TECNICA",
				"EN_VALIDACION_SEMANTICA",
				"PENDIENTE_DECISION_INV_E_PERTINENCIA"
			),
			enAnalisis: countByEstado("EN_ANALISIS"),
			enRevision: countByEstado("EN_REVISION_EDITORIAL"),
			enConciliacion: countByEstado("EN_CONCILIACION"),
			recurrentes: solicitudes.filter((item) => item.es_recurrente).length,
		},
		fuentes: {
			total: database.fuentes.length,
			activas: database.fuentes.filter((item) => item.estado === "activa").length,
			preliminares: database.fuentes.filter((item) => item.es_preliminar).length,
		},
		notificaciones: {
			total: notificaciones.length,
			noLeidas: notificaciones.filter((item) => !item.leida).length,
		},
		auditoria: {
			total: database.logs_auditoria.length,
		},
		historial: {
			total: database.historial_solicitud.length,
		},
		usuarios: {
			total: database.usuarios.length,
			activos: database.usuarios.filter((item) => item.activo).length,
		},
	};
}
