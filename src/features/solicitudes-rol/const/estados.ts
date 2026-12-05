import type { EstadoSolicitudRol } from "../types";

export interface EstadoSolicitudRolMeta {
	codigo: EstadoSolicitudRol;
	label: string;
	description: string;
	tone: "default" | "secondary" | "warning" | "success" | "destructive" | "info";
}

export const ESTADOS_SOLICITUD_ROL: Record<EstadoSolicitudRol, EstadoSolicitudRolMeta> = {
	PENDIENTE: {
		codigo: "PENDIENTE",
		label: "Pendiente",
		description: "La solicitud espera revisión de Dirección o Administración.",
		tone: "warning",
	},
	EN_PROCESO: {
		codigo: "EN_PROCESO",
		label: "En proceso",
		description: "Un revisor tomó la solicitud para evaluarla.",
		tone: "info",
	},
	APROBADA: {
		codigo: "APROBADA",
		label: "Aprobada",
		description: "La acreditación fue aprobada y el rol INV-E asignado.",
		tone: "success",
	},
	RECHAZADA: {
		codigo: "RECHAZADA",
		label: "Rechazada",
		description: "La solicitud fue rechazada con observaciones.",
		tone: "destructive",
	},
};

export const ESTADO_SOLICITUD_ROL_OPTIONS = (
	Object.values(ESTADOS_SOLICITUD_ROL) as EstadoSolicitudRolMeta[]
).map((estado) => ({ value: estado.codigo, label: estado.label }));
