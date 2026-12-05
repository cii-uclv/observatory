import type { ZodError } from "zod";

import {
	conflictError,
	type DataErrorFields,
	forbiddenError,
	notFoundError,
	paginate,
	type Paginated,
	validationError,
} from "@/lib/data";
import {
	appendAuditLog,
	appendNotification,
	getMockDb,
	getMockErrorScenario,
	type InfoInvestigadorExterno,
	type MockDatabase,
	mockEvents,
	mutateMockDb,
	nextMockId,
	type RolCodigo,
	simulateLatency,
	type SolicitudRol,
	throwMockScenario,
	type UsuarioDemo,
	type UsuarioRol,
} from "@/lib/mock";

import { createSolicitudRolSchema, resolveSolicitudRolSchema } from "../schemas";
import type {
	CreateSolicitudRolPayload,
	ResolveSolicitudRolPayload,
	SolicitudesRolRepository,
	SolicitudesRolResumen,
	SolicitudRolActor,
	SolicitudRolDetail,
	SolicitudRolFilters,
} from "../types";

const REVIEW_ROLES: ReadonlySet<RolCodigo> = new Set<RolCodigo>(["DIR-E", "ADM-S"]);

function zodErrorToFields(error: ZodError): DataErrorFields {
	const fields: DataErrorFields = {};
	for (const issue of error.issues) {
		const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
		fields[key] = [...(fields[key] ?? []), issue.message];
	}
	return fields;
}

function formatUserFullName(
	usuario: Pick<UsuarioDemo, "nombres" | "apellidos" | "nombre_usuario">
): string {
	const full = `${usuario.nombres} ${usuario.apellidos}`.trim();
	return full || usuario.nombre_usuario;
}

function normalizeSearchText(value: string): string {
	return value
		.trim()
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "");
}

function assertCanReview(actor: SolicitudRolActor): void {
	if (actor.is_read_only || actor.rol_efectivo === "SIS-O") {
		throw forbiddenError("El rol de simulación SIS-O opera en modo solo lectura.");
	}
	if (!REVIEW_ROLES.has(actor.rol_efectivo)) {
		throw forbiddenError(
			"Solo Dirección Estratégica o Administración del Sistema pueden resolver solicitudes de rol."
		);
	}
}

function assertCanList(actor: SolicitudRolActor): void {
	if (!REVIEW_ROLES.has(actor.rol_efectivo) && actor.rol_efectivo !== "SIS-O") {
		throw forbiddenError("No tienes permisos para consultar la bandeja de solicitudes de rol.");
	}
}

function assertCanConsult(actor: SolicitudRolActor, solicitud: SolicitudRol): void {
	const isOwner = solicitud.usuario_id === actor.usuario_id;
	if (isOwner) {
		return;
	}
	if (REVIEW_ROLES.has(actor.rol_efectivo) || actor.rol_efectivo === "SIS-O") {
		return;
	}
	throw forbiddenError("No tienes permisos para consultar esta solicitud de rol.");
}

function buildDetail(db: MockDatabase, solicitud: SolicitudRol): SolicitudRolDetail {
	const historial = db.historial_solicitud_rol
		.filter((entry) => entry.solicitud_rol_id === solicitud.solicitud_rol_id)
		.sort((left, right) => left.fecha.localeCompare(right.fecha));

	return { ...solicitud, historial: historial.map((entry) => ({ ...entry })) };
}

function hasOpenRequest(db: MockDatabase, usuarioId: number): SolicitudRol | undefined {
	return db.solicitudes_rol.find(
		(entry) =>
			entry.usuario_id === usuarioId &&
			(entry.estado === "PENDIENTE" || entry.estado === "EN_PROCESO")
	);
}

function appendHistory(
	db: MockDatabase,
	solicitud: SolicitudRol,
	estadoAnterior: SolicitudRol["estado"] | null,
	actor: SolicitudRolActor,
	motivo: string,
	now: string
): void {
	db.historial_solicitud_rol.push({
		historial_solicitud_rol_id: nextMockId(
			"HSR",
			db.historial_solicitud_rol.map((item) => item.historial_solicitud_rol_id)
		),
		solicitud_rol_id: solicitud.solicitud_rol_id,
		estado_anterior: estadoAnterior,
		estado_nuevo: solicitud.estado,
		actor_rol: actor.rol_efectivo,
		actor_usuario_id: actor.usuario_id,
		motivo,
		fecha: now,
		origen: "demo",
	});
}

function ensureInvestigatorAssignment(
	db: MockDatabase,
	solicitud: SolicitudRol,
	actor: SolicitudRolActor,
	now: string
): void {
	let usuario = db.usuarios.find(
		(entry) =>
			entry.usuario_id === solicitud.usuario_id || entry.nombre_usuario === solicitud.nombre_usuario
	);

	if (!usuario) {
		const created: UsuarioDemo = {
			usuario_id: solicitud.usuario_id,
			nombre_usuario: solicitud.nombre_usuario,
			correo_electronico: solicitud.correo_electronico,
			nombres: solicitud.nombres,
			apellidos: solicitud.apellidos,
			roles: ["USR-P"],
			es_staff: false,
			activo: true,
			origen: "demo",
			creado_en: now,
			actualizado_en: now,
		};
		db.usuarios.push(created);
		usuario = created;
	}

	if (!usuario.roles.includes("INV-E")) {
		usuario.roles = [...usuario.roles, "INV-E"];
	}
	usuario.actualizado_en = now;

	const existingAssignment = db.usuario_roles.find(
		(entry) =>
			entry.usuario_id === usuario?.usuario_id && entry.rol_codigo === "INV-E" && entry.activo
	);

	if (!existingAssignment) {
		const assignment: UsuarioRol = {
			usuario_rol_id: nextMockId(
				"UROL",
				db.usuario_roles.map((item) => item.usuario_rol_id)
			),
			usuario_id: usuario.usuario_id,
			rol_codigo: "INV-E",
			activo: true,
			fecha_asignacion: now,
			fecha_vencimiento: null,
			fecha_revocacion: null,
			motivo_asignacion: `Aprobación de solicitud de acreditación ${solicitud.solicitud_rol_id}.`,
			motivo_revocacion: null,
			asignado_por_id: actor.usuario_id,
			revocado_por_id: null,
			es_suplencia: false,
			rol_suplido_codigo: null,
			origen: "demo",
		};
		db.usuario_roles.push(assignment);
	}

	const info = db.info_investigador_externo.find(
		(entry) => entry.usuario_id === usuario?.usuario_id
	);

	if (info) {
		info.institucion = solicitud.institucion;
		info.grado_academico = solicitud.grado_academico;
		info.area_interes = solicitud.area_interes;
		info.motivacion = solicitud.motivacion;
		info.solicitud_aprobada_por = actor.usuario_id;
		info.fecha_aprobacion = now;
		info.ultima_actividad = now;
		return;
	}

	const createdInfo: InfoInvestigadorExterno = {
		info_investigador_id: nextMockId(
			"INF",
			db.info_investigador_externo.map((item) => item.info_investigador_id)
		),
		usuario_id: usuario.usuario_id,
		institucion: solicitud.institucion,
		grado_academico: solicitud.grado_academico,
		area_interes: solicitud.area_interes,
		motivacion: solicitud.motivacion,
		solicitud_aprobada_por: actor.usuario_id,
		fecha_aprobacion: now,
		ultima_actividad: now,
		origen: "demo",
	};
	db.info_investigador_externo.push(createdInfo);
}

export class MockSolicitudesRolRepository implements SolicitudesRolRepository {
	async getMyRequest(actor: SolicitudRolActor): Promise<SolicitudRolDetail | null> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());

		const db = getMockDb();
		const requests = db.solicitudes_rol
			.filter((entry) => entry.usuario_id === actor.usuario_id)
			.sort((left, right) => right.fecha_solicitud.localeCompare(left.fecha_solicitud));

		return requests[0] ? buildDetail(db, requests[0]) : null;
	}

	async createRequest(
		actor: SolicitudRolActor,
		payload: CreateSolicitudRolPayload
	): Promise<SolicitudRolDetail> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());

		if (actor.is_read_only || actor.rol_efectivo === "SIS-O") {
			throw forbiddenError("El rol de simulación SIS-O opera en modo solo lectura.");
		}

		if (actor.rol_efectivo === "INV-E") {
			throw conflictError("Tu cuenta ya tiene el rol Investigador Externo (INV-E).");
		}

		const parsed = createSolicitudRolSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError("Revisa los datos de tu solicitud.", zodErrorToFields(parsed.error));
		}

		const dbSnapshot = getMockDb();
		const open = hasOpenRequest(dbSnapshot, actor.usuario_id);
		if (open) {
			throw conflictError(
				`Ya tienes una solicitud de acreditación ${open.estado === "PENDIENTE" ? "pendiente" : "en proceso"} (${open.solicitud_rol_id}).`,
				{
					usuario_id: ["Ya existe una solicitud de rol abierta para tu cuenta."],
				}
			);
		}

		const data = parsed.data;
		const now = new Date().toISOString();

		const { detail, auditLog, notification } = mutateMockDb((db) => {
			const solicitud: SolicitudRol = {
				solicitud_rol_id: nextMockId(
					"SR",
					db.solicitudes_rol.map((item) => item.solicitud_rol_id)
				),
				usuario_id: actor.usuario_id,
				nombre_usuario: actor.nombre_usuario,
				correo_electronico: actor.correo_electronico,
				nombres: actor.nombres,
				apellidos: actor.apellidos,
				rol_solicitante: actor.rol_efectivo,
				institucion: data.institucion,
				grado_academico: data.grado_academico,
				area_interes: data.area_interes,
				motivacion: data.motivacion,
				estado: "PENDIENTE",
				fecha_solicitud: now,
				fecha_actualizacion: now,
				revisor_usuario_id: null,
				revisor_rol: null,
				revisor_nombre: null,
				fecha_revision: null,
				solicitud_aprobada_por: null,
				fecha_aprobacion: null,
				observaciones: null,
				origen: "demo",
			};
			db.solicitudes_rol.push(solicitud);
			appendHistory(db, solicitud, null, actor, "Solicitud de acreditación INV-E registrada.", now);

			const notification = appendNotification(db, {
				tipo_evento: "SOLICITUD_ROL_REGISTRADA",
				destinatario_rol: "DIR-E",
				mensaje: `Nueva solicitud de acreditación INV-E de ${formatUserFullName({
					nombres: actor.nombres,
					apellidos: actor.apellidos,
					nombre_usuario: actor.nombre_usuario,
				})} pendiente de revisión.`,
				accion_url: `/panel/solicitudes-rol/${solicitud.solicitud_rol_id}`,
			});

			const auditLog = appendAuditLog(db, {
				entidad_tipo: "solicitud_rol",
				entidad_id: solicitud.solicitud_rol_id,
				operacion: "crear",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: "Solicitud de acreditación INV-E registrada.",
				valores_anteriores: null,
				valores_nuevos: {
					institucion: solicitud.institucion,
					grado_academico: solicitud.grado_academico,
					area_interes: solicitud.area_interes,
					estado: solicitud.estado,
				},
				fecha: now,
				origen: "demo",
			});

			return { detail: buildDetail(db, solicitud), auditLog, notification };
		});

		mockEvents.emit("audit.logged", auditLog);
		mockEvents.emit("notification.created", notification);
		return detail;
	}

	async listRequests(
		actor: SolicitudRolActor,
		filters: SolicitudRolFilters = {}
	): Promise<Paginated<SolicitudRol>> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCanList(actor);

		const db = getMockDb();
		const term = normalizeSearchText(filters.search ?? "");
		const institucion = normalizeSearchText(filters.institucion ?? "");

		let items = db.solicitudes_rol.map((entry) => ({ ...entry }));

		if (term) {
			items = items.filter((entry) => {
				const haystack = [
					entry.nombres,
					entry.apellidos,
					entry.nombre_usuario,
					entry.correo_electronico,
					entry.institucion,
					entry.area_interes,
				]
					.map(normalizeSearchText)
					.join(" ");
				return haystack.includes(term);
			});
		}

		if (institucion) {
			items = items.filter((entry) => normalizeSearchText(entry.institucion).includes(institucion));
		}

		if (filters.estado && filters.estado !== "all") {
			items = items.filter((entry) => entry.estado === filters.estado);
		}

		items.sort((left, right) => right.fecha_solicitud.localeCompare(left.fecha_solicitud));

		return paginate(items, filters.page, filters.page_size);
	}

	async getRequest(actor: SolicitudRolActor, id: string): Promise<SolicitudRolDetail> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());

		const db = getMockDb();
		const solicitud = db.solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
		if (!solicitud) {
			throw notFoundError("Solicitud de rol", id);
		}
		assertCanConsult(actor, solicitud);

		return buildDetail(db, solicitud);
	}

	async getResumen(actor: SolicitudRolActor): Promise<SolicitudesRolResumen> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCanList(actor);

		const items = getMockDb().solicitudes_rol;

		return {
			total: items.length,
			pendientes: items.filter((entry) => entry.estado === "PENDIENTE").length,
			en_proceso: items.filter((entry) => entry.estado === "EN_PROCESO").length,
			aprobadas: items.filter((entry) => entry.estado === "APROBADA").length,
			rechazadas: items.filter((entry) => entry.estado === "RECHAZADA").length,
		};
	}

	async markInProgress(actor: SolicitudRolActor, id: string): Promise<SolicitudRolDetail> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanReview(actor);

		const solicitud = getMockDb().solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
		if (!solicitud) {
			throw notFoundError("Solicitud de rol", id);
		}
		if (solicitud.estado === "APROBADA" || solicitud.estado === "RECHAZADA") {
			throw conflictError("Esta solicitud ya fue resuelta y no puede volver a abrirse.");
		}

		const now = new Date().toISOString();
		const { detail, auditLog } = mutateMockDb((db) => {
			const current = db.solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
			if (!current) {
				throw notFoundError("Solicitud de rol", id);
			}

			const previous = { ...current };
			current.estado = "EN_PROCESO";
			current.revisor_usuario_id = actor.usuario_id;
			current.revisor_rol = actor.rol_efectivo;
			current.revisor_nombre = formatUserFullName({
				nombres: actor.nombres,
				apellidos: actor.apellidos,
				nombre_usuario: actor.nombre_usuario,
			});
			current.fecha_revision = now;
			current.fecha_actualizacion = now;

			appendHistory(db, current, previous.estado, actor, "Solicitud tomada para revisión.", now);
			const auditLog = appendAuditLog(db, {
				entidad_tipo: "solicitud_rol",
				entidad_id: current.solicitud_rol_id,
				operacion: "transicion",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: "Solicitud marcada en proceso.",
				valores_anteriores: { estado: previous.estado },
				valores_nuevos: { estado: current.estado },
				fecha: now,
				origen: "demo",
			});

			return { detail: buildDetail(db, current), auditLog };
		});

		mockEvents.emit("audit.logged", auditLog);
		return detail;
	}

	async approveRequest(
		actor: SolicitudRolActor,
		id: string,
		payload: ResolveSolicitudRolPayload = { decision: "aprobar" }
	): Promise<SolicitudRolDetail> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanReview(actor);

		const parsed = resolveSolicitudRolSchema.safeParse({ ...payload, decision: "aprobar" });
		if (!parsed.success) {
			throw validationError(
				"Revisa las observaciones de la aprobación.",
				zodErrorToFields(parsed.error)
			);
		}

		const dbSnapshot = getMockDb();
		const solicitud = dbSnapshot.solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
		if (!solicitud) {
			throw notFoundError("Solicitud de rol", id);
		}
		if (solicitud.estado === "APROBADA") {
			return buildDetail(dbSnapshot, solicitud);
		}
		if (solicitud.estado === "RECHAZADA") {
			throw conflictError("Esta solicitud fue rechazada y no puede aprobarse.");
		}

		const now = new Date().toISOString();
		const observaciones = parsed.data.observaciones?.trim()
			? parsed.data.observaciones.trim()
			: null;

		const { detail, auditLog, notification } = mutateMockDb((db) => {
			const current = db.solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
			if (!current) {
				throw notFoundError("Solicitud de rol", id);
			}

			const previous = { ...current };
			current.estado = "APROBADA";
			current.observaciones = observaciones;
			current.solicitud_aprobada_por = actor.usuario_id;
			current.fecha_aprobacion = now;
			current.fecha_actualizacion = now;
			current.revisor_usuario_id = current.revisor_usuario_id ?? actor.usuario_id;
			current.revisor_rol = current.revisor_rol ?? actor.rol_efectivo;
			current.revisor_nombre =
				current.revisor_nombre ??
				formatUserFullName({
					nombres: actor.nombres,
					apellidos: actor.apellidos,
					nombre_usuario: actor.nombre_usuario,
				});
			current.fecha_revision = now;

			ensureInvestigatorAssignment(db, current, actor, now);
			appendHistory(
				db,
				current,
				previous.estado,
				actor,
				observaciones ?? "Acreditación INV-E aprobada.",
				now
			);

			const notification = appendNotification(db, {
				tipo_evento: "SOLICITUD_ROL_APROBADA",
				destinatario_rol: "INV-E",
				destinatario_usuario_id: current.usuario_id,
				mensaje: `Tu solicitud ${current.solicitud_rol_id} fue aprobada. Ya tienes el rol Investigador Externo.`,
				accion_url: "/panel/mi-cuenta/solicitud-inv-e",
			});

			const auditLog = appendAuditLog(db, {
				entidad_tipo: "solicitud_rol",
				entidad_id: current.solicitud_rol_id,
				operacion: "asignar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: observaciones ?? "Acreditación INV-E aprobada y rol asignado.",
				valores_anteriores: { estado: previous.estado },
				valores_nuevos: {
					estado: current.estado,
					rol_asignado: "INV-E",
					solicitud_aprobada_por: current.solicitud_aprobada_por,
				},
				fecha: now,
				origen: "demo",
			});

			return { detail: buildDetail(db, current), auditLog, notification };
		});

		mockEvents.emit("audit.logged", auditLog);
		mockEvents.emit("notification.created", notification);
		return detail;
	}

	async rejectRequest(
		actor: SolicitudRolActor,
		id: string,
		payload: ResolveSolicitudRolPayload
	): Promise<SolicitudRolDetail> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanReview(actor);

		const parsed = resolveSolicitudRolSchema.safeParse({ ...payload, decision: "rechazar" });
		if (!parsed.success) {
			throw validationError(
				"Revisa las observaciones del rechazo.",
				zodErrorToFields(parsed.error)
			);
		}

		const dbSnapshot = getMockDb();
		const solicitud = dbSnapshot.solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
		if (!solicitud) {
			throw notFoundError("Solicitud de rol", id);
		}
		if (solicitud.estado === "RECHAZADA") {
			return buildDetail(dbSnapshot, solicitud);
		}
		if (solicitud.estado === "APROBADA") {
			throw conflictError("Esta solicitud ya fue aprobada y no puede rechazarse.");
		}

		const now = new Date().toISOString();
		const observaciones = parsed.data.observaciones?.trim() ?? "";

		const { detail, auditLog, notification } = mutateMockDb((db) => {
			const current = db.solicitudes_rol.find((entry) => entry.solicitud_rol_id === id);
			if (!current) {
				throw notFoundError("Solicitud de rol", id);
			}

			const previous = { ...current };
			current.estado = "RECHAZADA";
			current.observaciones = observaciones;
			current.fecha_actualizacion = now;
			current.revisor_usuario_id = current.revisor_usuario_id ?? actor.usuario_id;
			current.revisor_rol = current.revisor_rol ?? actor.rol_efectivo;
			current.revisor_nombre =
				current.revisor_nombre ??
				formatUserFullName({
					nombres: actor.nombres,
					apellidos: actor.apellidos,
					nombre_usuario: actor.nombre_usuario,
				});
			current.fecha_revision = now;

			appendHistory(db, current, previous.estado, actor, observaciones, now);

			const notification = appendNotification(db, {
				tipo_evento: "SOLICITUD_ROL_RECHAZADA",
				destinatario_rol: current.rol_solicitante,
				destinatario_usuario_id: current.usuario_id,
				mensaje: `Tu solicitud ${current.solicitud_rol_id} fue rechazada: ${observaciones}`,
				accion_url: "/panel/mi-cuenta/solicitud-inv-e",
			});

			const auditLog = appendAuditLog(db, {
				entidad_tipo: "solicitud_rol",
				entidad_id: current.solicitud_rol_id,
				operacion: "transicion",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: observaciones,
				valores_anteriores: { estado: previous.estado },
				valores_nuevos: { estado: current.estado },
				fecha: now,
				origen: "demo",
			});

			return { detail: buildDetail(db, current), auditLog, notification };
		});

		mockEvents.emit("audit.logged", auditLog);
		mockEvents.emit("notification.created", notification);
		return detail;
	}
}

export const solicitudesRolRepository: SolicitudesRolRepository =
	new MockSolicitudesRolRepository();
