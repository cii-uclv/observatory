import { isDataError } from "@/lib/data";
import { configureMockLatency, getMockDb, mockEvents, resetMockDb } from "@/lib/mock";

import { catalogsRepository } from "../repository";
import type { CatalogsActor } from "../types";

const ADMIN_ACTOR: CatalogsActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "ADM-S",
	is_read_only: false,
};

const READ_ONLY_ACTOR: CatalogsActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "SIS-O",
	is_read_only: true,
};

const GESTOR_ACTOR: CatalogsActor = {
	usuario_id: 4,
	nombre_usuario: "demo.gestion",
	rol_efectivo: "GES-I",
	is_read_only: false,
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

describe("MockCatalogsRepository (M17)", () => {
	beforeEach(() => {
		configureMockLatency({ enabled: false });
		resetMockDb();
	});

	it("lists every catalog with active/inactive counters", async () => {
		const summaries = await catalogsRepository.listCatalogs();
		const byKey = new Map(summaries.map((summary) => [summary.key, summary]));

		expect(summaries).toHaveLength(14);
		expect(byKey.get("tipos_fuente")?.total).toBe(8);
		expect(byKey.get("periodicidades")?.total).toBe(9);
		expect(byKey.get("palabras_clave")?.total).toBe(10);
		expect(byKey.get("palabras_clave")?.activos).toBe(10);
	});

	it("serves catalog options with contract metadata (periodicidad quincenal = 15 días)", async () => {
		const result = await catalogsRepository.getCatalogItems("periodicidades", {
			ordering: "orden,codigo",
			page_size: 100,
		});
		const quincenal = result.results.find((item) => item.codigo === "quincenal");

		expect(quincenal?.metadata?.dias).toBe(15);
		expect(result.results.every((item) => item.catalogo === "periodicidades")).toBe(true);
	});

	it("filters keywords by search and by active status", async () => {
		const search = await catalogsRepository.getCatalogItems("palabras_clave", {
			search: "biotec",
		});
		expect(search.results.map((item) => item.codigo)).toEqual(["biotecnología"]);

		await catalogsRepository.createCatalogItem(ADMIN_ACTOR, "palabras_clave", {
			codigo: "cuantica",
			nombre: "Computación cuántica",
			activo: false,
		});
		const inactive = await catalogsRepository.getCatalogItems("palabras_clave", {
			activo: false,
		});
		expect(inactive.results.map((item) => item.codigo)).toEqual(["cuantica"]);
	});

	it("creates a catalog value, logs audit and rejects duplicate codes (409)", async () => {
		const auditListener = jest.fn();
		const unsubscribe = mockEvents.on("audit.logged", auditListener);

		const created = await catalogsRepository.createCatalogItem(ADMIN_ACTOR, "tipos_fuente", {
			codigo: "tesis",
			nombre: "Tesis doctorales",
			descripcion: "Producción de tesis defendidas.",
		});

		expect(created.codigo).toBe("tesis");
		expect(created.activo).toBe(true);
		expect(created.orden).toBe(9);
		expect(auditListener).toHaveBeenCalledTimes(1);
		expect(
			getMockDb().logs_auditoria.some(
				(log) =>
					log.entidad_tipo === "catalogo:tipos_fuente" &&
					log.entidad_id === "tesis" &&
					log.operacion === "crear"
			)
		).toBe(true);

		await expectDataErrorStatus(
			catalogsRepository.createCatalogItem(ADMIN_ACTOR, "tipos_fuente", {
				codigo: "tesis",
				nombre: "Tesis duplicadas",
			}),
			409
		);

		unsubscribe();
	});

	it("updates and toggles values without deleting them, keeping audit trail", async () => {
		const updated = await catalogsRepository.updateCatalogItem(
			ADMIN_ACTOR,
			"niveles_prioridad",
			"alta",
			{
				nombre: "Alta prioridad",
				activo: true,
				orden: 3,
			}
		);
		expect(updated.nombre).toBe("Alta prioridad");

		const deactivated = await catalogsRepository.toggleCatalogItemActive(
			ADMIN_ACTOR,
			"niveles_prioridad",
			"alta",
			false
		);
		expect(deactivated.activo).toBe(false);

		const stored = getMockDb().catalogos.niveles_prioridad.find((item) => item.codigo === "alta");
		expect(stored?.activo).toBe(false);

		const audit = await catalogsRepository.listCatalogAudit("niveles_prioridad");
		expect(audit.length).toBeGreaterThanOrEqual(2);
		expect(audit[0].entidad_tipo).toBe("catalogo:niveles_prioridad");
	});

	it("lets every role read catalogs but only ADM-S write", async () => {
		await expect(
			catalogsRepository.getCatalogItems("tipos_fuente", { activo: true })
		).resolves.toBeTruthy();

		await expectDataErrorStatus(
			catalogsRepository.createCatalogItem(GESTOR_ACTOR, "tipos_fuente", {
				codigo: "otro",
				nombre: "Otro tipo",
			}),
			403
		);

		await expectDataErrorStatus(
			catalogsRepository.toggleCatalogItemActive(
				READ_ONLY_ACTOR,
				"tipos_fuente",
				"personas",
				false
			),
			403
		);
	});

	it("returns 404 for unknown catalog keys", async () => {
		await expectDataErrorStatus(catalogsRepository.getCatalogItems("desconocido" as never), 404);
	});
});
