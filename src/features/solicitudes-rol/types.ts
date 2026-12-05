import type { Paginated } from "@/lib/data";
import type {
	EstadoSolicitudRolCodigo,
	HistorialSolicitudRol,
	RolCodigo,
	SolicitudRol,
} from "@/lib/mock";

/**
 * Minimal identity passed from the app layer into the solicitudes-rol
 * repository so the feature never imports `features/auth` or `features/workspace`.
 */
export interface SolicitudRolActor {
	usuario_id: number;
	nombre_usuario: string;
	correo_electronico: string;
	nombres: string;
	apellidos: string;
	rol_efectivo: RolCodigo;
	is_read_only?: boolean;
}

export type EstadoSolicitudRol = EstadoSolicitudRolCodigo;

export interface SolicitudRolDetail extends SolicitudRol {
	historial: HistorialSolicitudRol[];
}

export interface SolicitudesRolResumen {
	total: number;
	pendientes: number;
	en_proceso: number;
	aprobadas: number;
	rechazadas: number;
}

export interface SolicitudRolFilters {
	search?: string;
	estado?: EstadoSolicitudRol | "all";
	institucion?: string;
	page?: number;
	page_size?: number;
}

export interface CreateSolicitudRolPayload {
	institucion: string;
	grado_academico: string;
	area_interes: string;
	motivacion: string;
	truthfulness: boolean;
}

export type DecisionSolicitudRol = "aprobar" | "rechazar";

export interface ResolveSolicitudRolPayload {
	decision: DecisionSolicitudRol;
	observaciones?: string | null;
}

export interface SolicitudesRolRepository {
	getMyRequest(actor: SolicitudRolActor): Promise<SolicitudRolDetail | null>;
	createRequest(
		actor: SolicitudRolActor,
		payload: CreateSolicitudRolPayload
	): Promise<SolicitudRolDetail>;
	listRequests(
		actor: SolicitudRolActor,
		filters?: SolicitudRolFilters
	): Promise<Paginated<SolicitudRol>>;
	getRequest(actor: SolicitudRolActor, id: string): Promise<SolicitudRolDetail>;
	getResumen(actor: SolicitudRolActor): Promise<SolicitudesRolResumen>;
	markInProgress(actor: SolicitudRolActor, id: string): Promise<SolicitudRolDetail>;
	approveRequest(
		actor: SolicitudRolActor,
		id: string,
		payload?: ResolveSolicitudRolPayload
	): Promise<SolicitudRolDetail>;
	rejectRequest(
		actor: SolicitudRolActor,
		id: string,
		payload: ResolveSolicitudRolPayload
	): Promise<SolicitudRolDetail>;
}
