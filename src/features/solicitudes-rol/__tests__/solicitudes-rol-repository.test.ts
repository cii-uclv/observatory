import { isDataError } from "@/lib/data";
import { configureMockLatency, getMockDb, mockEvents, resetMockDb } from "@/lib/mock";

import { solicitudesRolRepository } from "../repository/solicitudes-rol-repository";
import type { SolicitudRolActor } from "../types";

const PUBLIC_ACTOR: SolicitudRolActor = {
	usuario_id: 8,
	nombre_usuario: "demo.publico",
	correo_electronico: "demo.publico@observatorio.test",
	nombres: "Paula",
	apellidos: "Pública",
	rol_efectivo: "USR-P",
	is_read_only: false,
};

const ANALYST_ACTOR: SolicitudRolActor = {
	usuario_id: 3,
	nombre_usuario: "demo.analista",
	correo_electronico: "demo.analista@observatorio.test",
	nombres: "Ana",
	apellidos: "Analista",
	rol_efectivo: "ANA-S",
	is_read_only: false,
};

const DIRECTOR_ACTOR: SolicitudRolActor = {
	usuario_id: 2,
	nombre_usuario: "demo.direccion",
	correo_electronico: "demo.direccion@observatorio.test",
	nombres: "Diego",
	apellidos: "Dirección",
	rol_efectivo: "DIR-E",
	is_read_only: false,
};

const SISO_ACTOR: SolicitudRolActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	correo_electronico: "demo.admin@observatorio.test",
	nombres: "Ada",
	apellidos: "Administradora",
	rol_efectivo: "SIS-O",
	is_read_only: true,
};

const VALID_PAYLOAD = {
	institucion: "Universidad Tecnológica de La Habana",
	grado_academico: "Doctorado",
	area_interes: "Energía",
	motivacion: "Deseo aportar fuentes académicas sobre transición energética cubana.",
	truthfulness: true as const,
};

async function expectDataErrorStatus(promise: Promise<unknown>, status: number): Promise<void> {
	try {
		await promise;
		throw new Error(`Expected DataError with status ${status}, but promise resolved.`);
	} catch (error) {
		expect(isDataError(error)).toBe(true);
		if (isDataError(error)) {
			expect(error.status).toBe(status);
		}
	}
}

describe("MockSolicitudesRolRepository (M03)", () => {
	beforeEach(() => {
		configureMockLatency({ enabled: false });
		resetMockDb();
	});

	it("returns the requester's latest request with its history", async () => {
		const mine = await solicitudesRolRepository.getMyRequest(PUBLIC_ACTOR);

		expect(mine?.solicitud_rol_id).toBe("SR-0002");
		expect(mine?.estado).toBe("PENDIENTE");
		expect(mine?.historial).toHaveLength(1);
		expect(mine?.historial[0].estado_nuevo).toBe("PENDIENTE");
	});

	it("lists and filters requests for review roles", async () => {
		const all = await solicitudesRolRepository.listRequests(DIRECTOR_ACTOR, { page_size: 20 });
		expect(all.count).toBe(2);

		const pending = await solicitudesRolRepository.listRequests(DIRECTOR_ACTOR, {
			estado: "PENDIENTE",
		});
		expect(pending.results.map((item) => item.solicitud_rol_id)).toEqual(["SR-0002"]);

		const search = await solicitudesRolRepository.listRequests(DIRECTOR_ACTOR, {
			search: "habana",
		});
		expect(search.results.map((item) => item.solicitud_rol_id)).toEqual(["SR-0002"]);

		const resumen = await solicitudesRolRepository.getResumen(DIRECTOR_ACTOR);
		expect(resumen).toEqual({
			total: 2,
			pendientes: 1,
			en_proceso: 0,
			aprobadas: 0,
			rechazadas: 1,
		});
	});

	it("prevents non-review roles from listing the inbox", async () => {
		await expectDataErrorStatus(solicitudesRolRepository.listRequests(PUBLIC_ACTOR), 403);
	});

	it("prevents read-only roles from creating requests", async () => {
		await expectDataErrorStatus(
			solicitudesRolRepository.createRequest(SISO_ACTOR, VALID_PAYLOAD),
			403
		);
	});

	it("rejects a second open request for the same user (409)", async () => {
		await expectDataErrorStatus(
			solicitudesRolRepository.createRequest(PUBLIC_ACTOR, VALID_PAYLOAD),
			409
		);
	});

	it("validates the request payload before persisting", async () => {
		await expectDataErrorStatus(
			solicitudesRolRepository.createRequest(ANALYST_ACTOR, {
				...VALID_PAYLOAD,
				institucion: "AB",
				motivacion: "corta",
			}),
			422
		);
	});

	it("creates a pending request, notifies DIR-E and audits it", async () => {
		const auditListener = jest.fn();
		const notificationListener = jest.fn();
		const unsubscribeAudit = mockEvents.on("audit.logged", auditListener);
		const unsubscribeNotification = mockEvents.on("notification.created", notificationListener);

		const created = await solicitudesRolRepository.createRequest(ANALYST_ACTOR, VALID_PAYLOAD);

		expect(created.estado).toBe("PENDIENTE");
		expect(created.historial).toHaveLength(1);
		expect(auditListener).toHaveBeenCalledTimes(1);
		expect(notificationListener).toHaveBeenCalledTimes(1);
		expect(
			getMockDb().notificaciones.some(
				(item) =>
					item.tipo_evento === "SOLICITUD_ROL_REGISTRADA" &&
					item.accion_url === `/panel/solicitudes-rol/${created.solicitud_rol_id}`
			)
		).toBe(true);

		unsubscribeAudit();
		unsubscribeNotification();
	});

	it("rejects without observations (422) and requires them", async () => {
		await expectDataErrorStatus(
			solicitudesRolRepository.rejectRequest(DIRECTOR_ACTOR, "SR-0002", {
				decision: "rechazar",
				observaciones: "corto",
			}),
			422
		);
	});

	it("marks a request in process and assigns the reviewer", async () => {
		const updated = await solicitudesRolRepository.markInProgress(DIRECTOR_ACTOR, "SR-0002");

		expect(updated.estado).toBe("EN_PROCESO");
		expect(updated.revisor_usuario_id).toBe(2);
		expect(updated.revisor_rol).toBe("DIR-E");
		expect(updated.historial.at(-1)?.estado_nuevo).toBe("EN_PROCESO");
	});

	it("approves a request: assigns INV-E, upserts researcher info, notifies and is idempotent", async () => {
		const approved = await solicitudesRolRepository.approveRequest(DIRECTOR_ACTOR, "SR-0002");

		expect(approved.estado).toBe("APROBADA");
		expect(approved.fecha_aprobacion).toBeTruthy();

		const db = getMockDb();
		const usuario = db.usuarios.find((item) => item.usuario_id === 8);
		expect(usuario?.roles).toContain("INV-E");
		expect(
			db.usuario_roles.some(
				(item) => item.usuario_id === 8 && item.rol_codigo === "INV-E" && item.activo
			)
		).toBe(true);
		expect(db.info_investigador_externo.find((item) => item.usuario_id === 8)?.institucion).toBe(
			"Universidad de La Habana"
		);
		expect(
			db.notificaciones.some(
				(item) =>
					item.tipo_evento === "SOLICITUD_ROL_APROBADA" && item.destinatario_usuario_id === 8
			)
		).toBe(true);

		const auditCount = getMockDb().logs_auditoria.filter(
			(log) => log.entidad_tipo === "solicitud_rol" && log.entidad_id === "SR-0002"
		).length;
		const again = await solicitudesRolRepository.approveRequest(DIRECTOR_ACTOR, "SR-0002");

		expect(again.estado).toBe("APROBADA");
		expect(
			getMockDb().logs_auditoria.filter(
				(log) => log.entidad_tipo === "solicitud_rol" && log.entidad_id === "SR-0002"
			).length
		).toBe(auditCount);
	});

	it("rejects an in-process request and notifies the requester", async () => {
		await solicitudesRolRepository.markInProgress(DIRECTOR_ACTOR, "SR-0002");
		const rejected = await solicitudesRolRepository.rejectRequest(DIRECTOR_ACTOR, "SR-0002", {
			decision: "rechazar",
			observaciones: "No se pudo verificar el vínculo institucional declarado.",
		});

		expect(rejected.estado).toBe("RECHAZADA");
		expect(rejected.observaciones).toContain("vínculo institucional");
		expect(
			getMockDb().notificaciones.some(
				(item) =>
					item.tipo_evento === "SOLICITUD_ROL_RECHAZADA" && item.destinatario_usuario_id === 8
			)
		).toBe(true);
	});

	it("blocks resolving or reading other users' requests with forbidden roles", async () => {
		const created = await solicitudesRolRepository.createRequest(ANALYST_ACTOR, VALID_PAYLOAD);

		await expectDataErrorStatus(
			solicitudesRolRepository.approveRequest(PUBLIC_ACTOR, "SR-0002"),
			403
		);
		await expectDataErrorStatus(
			solicitudesRolRepository.getRequest(PUBLIC_ACTOR, created.solicitud_rol_id),
			403
		);
	});

	it("rejects approval of an already rejected request (409)", async () => {
		await expectDataErrorStatus(
			solicitudesRolRepository.approveRequest(DIRECTOR_ACTOR, "SR-0001"),
			409
		);
	});

	it("returns not found for unknown ids", async () => {
		await expectDataErrorStatus(
			solicitudesRolRepository.getRequest(DIRECTOR_ACTOR, "SR-9999"),
			404
		);
	});
});
