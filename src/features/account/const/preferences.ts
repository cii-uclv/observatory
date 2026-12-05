import type { DiaSemanaCodigo, PreferenciaNotificacionCodigo } from "@/lib/mock";

import type { UpdateNotificationPreferencesPayload } from "../types";

export interface PreferenceOption<T extends string> {
	value: T;
	label: string;
	description?: string;
}

export const PREFERENCIA_NOTIFICACION_VALUES: readonly [
	PreferenciaNotificacionCodigo,
	...PreferenciaNotificacionCodigo[],
] = ["inmediata", "diaria", "semanal", "ninguna"];

export const DIA_SEMANA_VALUES: readonly [DiaSemanaCodigo, ...DiaSemanaCodigo[]] = [
	"lunes",
	"martes",
	"miercoles",
	"jueves",
	"viernes",
	"sabado",
	"domingo",
];

export const PREFERENCIA_NOTIFICACION_OPTIONS: PreferenceOption<PreferenciaNotificacionCodigo>[] = [
	{
		value: "inmediata",
		label: "Inmediata",
		description: "Recibe cada notificación en cuanto ocurre el evento.",
	},
	{
		value: "diaria",
		label: "Resumen diario",
		description: "Agrupa las novedades en un único correo diario a la hora elegida.",
	},
	{
		value: "semanal",
		label: "Resumen semanal",
		description: "Envía un compendio semanal el día y la hora configurados.",
	},
	{
		value: "ninguna",
		label: "Solo en el panel",
		description: "No envía resúmenes automáticos; consulta tus avisos dentro del Observatorio.",
	},
];

export const DIA_SEMANA_OPTIONS: PreferenceOption<DiaSemanaCodigo>[] = [
	{ value: "lunes", label: "Lunes" },
	{ value: "martes", label: "Martes" },
	{ value: "miercoles", label: "Miércoles" },
	{ value: "jueves", label: "Jueves" },
	{ value: "viernes", label: "Viernes" },
	{ value: "sabado", label: "Sábado" },
	{ value: "domingo", label: "Domingo" },
];

export const DEFAULT_NOTIFICATION_PREFERENCES: UpdateNotificationPreferencesPayload = {
	preferencia_notificacion: "inmediata",
	digest_dia_semana: null,
	digest_hora: null,
	acepta_emails: true,
};
