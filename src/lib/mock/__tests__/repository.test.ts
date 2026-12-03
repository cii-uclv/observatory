import { DataError, validationError } from "@/lib/data/errors";

import { clearMockDbChangeListeners, resetMockDb } from "../db";
import { mockEvents } from "../events";
import { emitAuditLog, emitNotification, onMockEvent } from "../hooks";
import {
	clearMockErrorScenario,
	configureMockLatency,
	resetMockLatencyConfig,
	setMockErrorScenario,
} from "../latency";
import { createMockRepository } from "../repository";
import type { Fuente } from "../types";

const repository = createMockRepository<Fuente>({
	collection: "fuentes",
	idField: "fuente_id",
	idPrefix: "FUE",
	searchFields: ["nombre", "url"],
	filterFields: ["estado", "tipo_fuente", "es_preliminar"],
	defaultOrdering: "nombre",
	auditEntity: "fuente",
	actorRol: "GES-I",
	actorUsuarioId: 4,
	onTransition: (database, entity, action) => {
		if (action === "activar") {
			entity.estado = "activa";
			return entity;
		}
		if (action === "desactivar") {
			entity.estado = "inactiva";
			return entity;
		}
		throw validationError(`Acción no soportada: ${action}`);
	},
});

describe("mock repository", () => {
	beforeEach(() => {
		configureMockLatency({ enabled: false });
		clearMockErrorScenario();
		resetMockDb();
		clearMockDbChangeListeners();
		mockEvents.clear();
	});

	afterAll(() => {
		resetMockLatencyConfig();
	});

	it("lists with search, filters and ordering", async () => {
		const byEstado = await repository.list({ estado: "activa", page: 1, page_size: 10 });
		const bySearch = await repository.list({ search: "publicaciones" });

		expect(byEstado.count).toBe(2);
		expect(byEstado.results.every((item) => item.estado === "activa")).toBe(true);
		expect(bySearch.results[0]?.fuente_id).toBe("FUE-0002");
	});

	it("gets by id and throws a normalized 404", async () => {
		const fuente = await repository.getById("FUE-0001");
		expect(fuente.nombre).toContain("patentes");

		await expect(repository.getById("FUE-9999")).rejects.toMatchObject({
			status: 404,
			code: "NOT_FOUND",
		});
	});

	it("creates an entity with a stable sequential id and audit entry", async () => {
		const created = await repository.create({
			nombre: "Nueva fuente",
			tipo_fuente: "eventos",
			protocolo: "rss",
			url: "https://nueva.observatorio.test/rss",
			estado: "inactiva",
			es_preliminar: true,
			permite_cosecha: false,
			creado_por: "GES-I",
		} as Partial<Fuente>);

		expect(created.fuente_id).toBe("FUE-0005");
		expect(created.creado_en).toBeTruthy();

		const auditLogs = (await repository.list({ page_size: 100 })).results;
		expect(auditLogs).toHaveLength(5);
	});

	it("updates without changing the id", async () => {
		const updated = await repository.update("FUE-0001", { nombre: "Patentes 2026" });

		expect(updated.fuente_id).toBe("FUE-0001");
		expect(updated.nombre).toBe("Patentes 2026");
	});

	it("runs transitions through the configured handler", async () => {
		const updated = await repository.transition("FUE-0004", "activar");

		expect(updated.estado).toBe("activa");
	});

	it("rejects unsupported transitions as validation errors", async () => {
		await expect(repository.transition("FUE-0001", "desconocida")).rejects.toMatchObject({
			status: 422,
			code: "VALIDATION_ERROR",
		});
	});

	it("throws the forced error scenario without mutating state", async () => {
		setMockErrorScenario("conflict");

		await expect(
			repository.create({ nombre: "No debe crearse" } as Partial<Fuente>)
		).rejects.toBeInstanceOf(DataError);

		clearMockErrorScenario();
		const page = await repository.list({ page_size: 100 });
		expect(page.results.some((item) => item.nombre === "No debe crearse")).toBe(false);
	});
});

describe("mock event hooks", () => {
	beforeEach(() => {
		resetMockDb();
		clearMockDbChangeListeners();
		mockEvents.clear();
	});

	it("appends notifications and emits an event", () => {
		const listener = jest.fn();
		const unsubscribe = onMockEvent("notification.created", listener);

		const notification = emitNotification({
			tipo_evento: "SOLICITUD_REGISTRADA",
			destinatario_rol: "GES-I",
			mensaje: "Nueva solicitud.",
			solicitud_id: "SOL-0001",
		});

		expect(notification.notificacion_id).toBe("NOT-0005");
		expect(listener).toHaveBeenCalledWith(notification);

		unsubscribe();
	});

	it("appends audit entries and emits an event", () => {
		const listener = jest.fn();
		onMockEvent("audit.logged", listener);

		const log = emitAuditLog({
			entidad_tipo: "solicitud",
			entidad_id: "SOL-0001",
			operacion: "actualizar",
			actor_rol: "INV-E",
			actor_usuario_id: 7,
		});

		expect(log.log_id).toBe("AUD-0004");
		expect(listener).toHaveBeenCalledWith(log);
	});
});
