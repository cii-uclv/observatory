"use client";

import { useEffect, useState } from "react";

import { getMockDb, type MockDatabase, onMockDbChange } from "@/lib/mock";

import { summarizeDatabase } from "../lib/summary";
import type {
	WorkspaceActivityItem,
	WorkspacePendingItem,
	WorkspaceRole,
	WorkspaceSummary,
} from "../types";

const ROLE_PENDING_ESTADOS: Partial<Record<WorkspaceRole, string[]>> = {
	"INV-E": [
		"REGISTRADA",
		"PENDIENTE_DECISION_INV_E_TECNICA",
		"PENDIENTE_DECISION_INV_E_PERTINENCIA",
		"EN_CONCILIACION",
		"SIN_FUENTES_VALIDAS",
		"PENDIENTE_CONFIRMACION_FUENTES_GES_I",
	],
	"GES-I": ["EN_VALIDACION_TECNICA", "EN_VALIDACION_SEMANTICA"],
	"ANA-S": ["EN_ANALISIS"],
	"COM-C": ["EN_REVISION_EDITORIAL"],
	"DIR-E": ["EN_CONCILIACION"],
	"ADM-S": [
		"REGISTRADA",
		"EN_VALIDACION_TECNICA",
		"EN_VALIDACION_SEMANTICA",
		"EN_CONCILIACION",
		"EN_ANALISIS",
		"EN_REVISION_EDITORIAL",
	],
};

export const ESTADO_LABELS: Record<string, string> = {
	REGISTRADA: "Registrada",
	EN_VALIDACION_TECNICA: "Validación técnica",
	PENDIENTE_DECISION_INV_E_TECNICA: "Decisión INV-E (técnica)",
	EN_VALIDACION_SEMANTICA: "Validación semántica",
	PENDIENTE_DECISION_INV_E_PERTINENCIA: "Decisión INV-E (pertinencia)",
	EN_CONCILIACION: "En conciliación",
	VALIDADA_ALMACENADA: "Validada y almacenada",
	EN_COSECHA: "En cosecha",
	EN_NORMALIZACION_METADATOS: "Normalización",
	SIN_FUENTES_VALIDAS: "Sin fuentes válidas",
	EN_ANALISIS: "En análisis",
	EN_REVISION_EDITORIAL: "Revisión editorial",
	PUBLICADA: "Publicada",
	CANCELADA: "Cancelada",
	EXPIRADA: "Expirada",
	RECURRENTE_ACTIVA: "Recurrente activa",
	PENDIENTE_CONFIRMACION_FUENTES_GES_I: "Confirmación de fuentes",
};

const AUDITORIA_LABELS: Record<string, string> = {
	crear: "creó",
	actualizar: "actualizó",
	eliminar: "eliminó",
	transicion: "transicionó",
	asignar: "asignó",
	revocar: "revocó",
	publicar: "publicó",
	descargar: "descargó",
};

export interface MockDashboard {
	summary: WorkspaceSummary;
	pending: WorkspacePendingItem[];
	activity: WorkspaceActivityItem[];
}

function buildPending(database: MockDatabase, role: WorkspaceRole): WorkspacePendingItem[] {
	const estados = ROLE_PENDING_ESTADOS[role];
	if (!estados) {
		return [];
	}

	return database.solicitudes
		.filter((item) => estados.includes(item.estado))
		.slice(0, 5)
		.map((item) => ({
			id: item.solicitud_id,
			title: item.titulo,
			status: ESTADO_LABELS[item.estado] ?? item.estado,
			href: "/panel/solicitudes",
		}));
}

function buildActivity(database: MockDatabase): WorkspaceActivityItem[] {
	return [...database.logs_auditoria]
		.sort((left, right) => right.fecha.localeCompare(left.fecha))
		.slice(0, 5)
		.map((item) => ({
			id: item.log_id,
			text: `${AUDITORIA_LABELS[item.operacion] ?? item.operacion} ${item.entidad_tipo} ${item.entidad_id}`,
			actor: item.actor_rol,
			date: item.fecha,
		}));
}

function buildDashboard(database: MockDatabase, role: WorkspaceRole): MockDashboard {
	return {
		summary: summarizeDatabase(database, role),
		pending: buildPending(database, role),
		activity: buildActivity(database),
	};
}

/**
 * Dashboard aggregates and short lists for the adaptive panel.
 * Recomputes when the mock snapshot changes (role switch, reset, mutations).
 */
export function useMockDashboard(role: WorkspaceRole): MockDashboard | null {
	const [dashboard, setDashboard] = useState<MockDashboard | null>(null);

	useEffect(() => {
		const update = () => setDashboard(buildDashboard(getMockDb(), role));

		update();
		return onMockDbChange(update);
	}, [role]);

	return dashboard;
}
