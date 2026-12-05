import type { ZodError } from "zod";

import {
	conflictError,
	type DataErrorFields,
	forbiddenError,
	notFoundError,
	type Paginated,
	validationError,
} from "@/lib/data";
import {
	appendAuditLog,
	type CatalogoItem,
	getMockDb,
	getMockErrorScenario,
	type MockDatabase,
	mockEvents,
	mutateMockDb,
	queryCollection,
	simulateLatency,
	throwMockScenario,
} from "@/lib/mock";

import { getCatalogDefinition, isCatalogKey } from "./definitions";
import { createCatalogItemSchema, updateCatalogItemSchema } from "./schemas";
import type {
	CatalogAuditEntry,
	CatalogItemFilters,
	CatalogItemRecord,
	CatalogKey,
	CatalogsActor,
	CatalogsRepository,
	CatalogSummary,
	CreateCatalogItemPayload,
	UpdateCatalogItemPayload,
} from "./types";

function zodErrorToFields(error: ZodError): DataErrorFields {
	const fields: DataErrorFields = {};
	for (const issue of error.issues) {
		const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
		fields[key] = [...(fields[key] ?? []), issue.message];
	}
	return fields;
}

function assertCatalogKey(catalogo: string): asserts catalogo is CatalogKey {
	if (!isCatalogKey(catalogo)) {
		throw notFoundError("Catálogo", catalogo);
	}
}

function assertCanWrite(actor: CatalogsActor): void {
	if (actor.is_read_only || actor.rol_efectivo === "SIS-O") {
		throw forbiddenError("El rol de simulación SIS-O opera en modo solo lectura.");
	}
	if (actor.rol_efectivo !== "ADM-S") {
		throw forbiddenError(
			"Solo el Administrador del Sistema puede mantener los catálogos maestros."
		);
	}
}

function toRecord(catalogo: CatalogKey, item: CatalogoItem): CatalogItemRecord {
	return { ...item, catalogo };
}

function findItem(
	db: MockDatabase,
	catalogo: CatalogKey,
	codigo: string
): CatalogoItem | undefined {
	return db.catalogos[catalogo].find(
		(item) => item.codigo.trim().toLowerCase() === codigo.trim().toLowerCase()
	);
}

function buildSummary(catalogo: CatalogKey, items: CatalogoItem[]): CatalogSummary {
	const definition = getCatalogDefinition(catalogo);
	const activos = items.filter((item) => item.activo !== false).length;
	return {
		...definition,
		total: items.length,
		activos,
		inactivos: items.length - activos,
	};
}

export class MockCatalogsRepository implements CatalogsRepository {
	async listCatalogs(): Promise<CatalogSummary[]> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());

		const db = getMockDb();
		return (Object.keys(db.catalogos) as CatalogKey[]).map((catalogo) =>
			buildSummary(catalogo, db.catalogos[catalogo])
		);
	}

	async getCatalogItems(
		catalogo: CatalogKey,
		filters: CatalogItemFilters = {}
	): Promise<Paginated<CatalogItemRecord>> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCatalogKey(catalogo);

		const db = getMockDb();
		const items = db.catalogos[catalogo].map((item) => toRecord(catalogo, item));

		const result = queryCollection(
			items,
			{
				search: filters.search?.trim() || undefined,
				activo: typeof filters.activo === "boolean" ? filters.activo : undefined,
				ordering: filters.ordering,
				page: filters.page,
				page_size: filters.page_size,
			},
			{
				searchFields: ["codigo", "nombre", "descripcion"],
				filterFields: ["activo"],
				defaultOrdering: "orden,codigo",
			}
		);

		return result;
	}

	async getCatalogItem(catalogo: CatalogKey, codigo: string): Promise<CatalogItemRecord> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCatalogKey(catalogo);

		const item = findItem(getMockDb(), catalogo, codigo);
		if (!item) {
			throw notFoundError("Valor de catálogo", codigo);
		}

		return toRecord(catalogo, item);
	}

	async listCatalogAudit(catalogo: CatalogKey, limit = 10): Promise<CatalogAuditEntry[]> {
		await simulateLatency("list");
		throwMockScenario(getMockErrorScenario());
		assertCatalogKey(catalogo);

		const entityType = `catalogo:${catalogo}`;
		return getMockDb()
			.logs_auditoria.filter((log) => log.entidad_tipo === entityType)
			.sort((a, b) => b.fecha.localeCompare(a.fecha))
			.slice(0, Math.max(1, limit));
	}

	async createCatalogItem(
		actor: CatalogsActor,
		catalogo: CatalogKey,
		payload: CreateCatalogItemPayload
	): Promise<CatalogItemRecord> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);
		assertCatalogKey(catalogo);

		const parsed = createCatalogItemSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError(
				"Revisa los datos del valor de catálogo.",
				zodErrorToFields(parsed.error)
			);
		}

		const data = parsed.data;
		const dbSnapshot = getMockDb();
		if (findItem(dbSnapshot, catalogo, data.codigo)) {
			throw conflictError(`Ya existe un valor "${data.codigo}" en el catálogo ${catalogo}.`, {
				codigo: ["Este código ya está registrado en el catálogo."],
			});
		}

		const now = new Date().toISOString();
		const { created, auditLog } = mutateMockDb((db) => {
			const items = db.catalogos[catalogo];
			const maxOrder = items.reduce((current, item) => Math.max(current, item.orden ?? 0), 0);
			const item: CatalogoItem = {
				codigo: data.codigo,
				nombre: data.nombre,
				orden: data.orden ?? maxOrder + 1,
				activo: data.activo ?? true,
				descripcion: data.descripcion || undefined,
				metadata: data.metadata,
			};
			items.push(item);

			const log = appendAuditLog(db, {
				entidad_tipo: `catalogo:${catalogo}`,
				entidad_id: item.codigo,
				operacion: "crear",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: `Alta del valor "${item.codigo}" en el catálogo ${catalogo}.`,
				valores_anteriores: null,
				valores_nuevos: {
					catalogo,
					codigo: item.codigo,
					nombre: item.nombre,
					activo: item.activo,
				},
				fecha: now,
				origen: "demo",
			});

			return { created: toRecord(catalogo, item), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return created;
	}

	async updateCatalogItem(
		actor: CatalogsActor,
		catalogo: CatalogKey,
		codigo: string,
		payload: UpdateCatalogItemPayload
	): Promise<CatalogItemRecord> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);
		assertCatalogKey(catalogo);

		const parsed = updateCatalogItemSchema.safeParse(payload);
		if (!parsed.success) {
			throw validationError(
				"Revisa los datos del valor de catálogo.",
				zodErrorToFields(parsed.error)
			);
		}

		const data = parsed.data;
		const current = findItem(getMockDb(), catalogo, codigo);
		if (!current) {
			throw notFoundError("Valor de catálogo", codigo);
		}

		const now = new Date().toISOString();
		const { updated, auditLog } = mutateMockDb((db) => {
			const item = findItem(db, catalogo, codigo);
			if (!item) {
				throw notFoundError("Valor de catálogo", codigo);
			}

			const before = {
				nombre: item.nombre,
				descripcion: item.descripcion ?? null,
				orden: item.orden ?? null,
				activo: item.activo ?? true,
				metadata: item.metadata ?? null,
			};

			item.nombre = data.nombre;
			item.descripcion = data.descripcion || undefined;
			item.orden = data.orden ?? item.orden;
			item.activo = data.activo;
			item.metadata = data.metadata;

			const log = appendAuditLog(db, {
				entidad_tipo: `catalogo:${catalogo}`,
				entidad_id: item.codigo,
				operacion: "actualizar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: `Actualización del valor "${item.codigo}" en el catálogo ${catalogo}.`,
				valores_anteriores: before,
				valores_nuevos: {
					nombre: item.nombre,
					descripcion: item.descripcion ?? null,
					orden: item.orden ?? null,
					activo: item.activo ?? true,
					metadata: item.metadata ?? null,
				},
				fecha: now,
				origen: "demo",
			});

			return { updated: toRecord(catalogo, item), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return updated;
	}

	async toggleCatalogItemActive(
		actor: CatalogsActor,
		catalogo: CatalogKey,
		codigo: string,
		activo: boolean
	): Promise<CatalogItemRecord> {
		await simulateLatency("mutation");
		throwMockScenario(getMockErrorScenario());
		assertCanWrite(actor);
		assertCatalogKey(catalogo);

		const current = findItem(getMockDb(), catalogo, codigo);
		if (!current) {
			throw notFoundError("Valor de catálogo", codigo);
		}

		const now = new Date().toISOString();
		const { updated, auditLog } = mutateMockDb((db) => {
			const item = findItem(db, catalogo, codigo);
			if (!item) {
				throw notFoundError("Valor de catálogo", codigo);
			}

			const previous = item.activo ?? true;
			item.activo = activo;

			const log = appendAuditLog(db, {
				entidad_tipo: `catalogo:${catalogo}`,
				entidad_id: item.codigo,
				operacion: "actualizar",
				actor_rol: actor.rol_efectivo,
				actor_usuario_id: actor.usuario_id,
				justificacion: activo
					? `Reactivación del valor "${item.codigo}" en el catálogo ${catalogo}.`
					: `Desactivación del valor "${item.codigo}" en el catálogo ${catalogo}.`,
				valores_anteriores: { activo: previous },
				valores_nuevos: { activo: item.activo },
				fecha: now,
				origen: "demo",
			});

			return { updated: toRecord(catalogo, item), auditLog: log };
		});

		mockEvents.emit("audit.logged", auditLog);
		return updated;
	}
}

export const catalogsRepository: CatalogsRepository = new MockCatalogsRepository();
