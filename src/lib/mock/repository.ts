/**
 * Generic mock repository over the shared in-memory database.
 *
 * Feature mock services compose this with their own id prefix, searchable
 * fields and transition handler. The result satisfies `Repository`.
 */

import { notFoundError, validationError } from "@/lib/data/errors";
import type { Repository } from "@/lib/data/repository";
import type { Paginated, QueryParams } from "@/lib/data/result";

import { getMockDb, mutateMockDb } from "./db";
import { mockEvents } from "./events";
import { appendAuditLog } from "./hooks";
import { nextMockId } from "./ids";
import { getMockErrorScenario, simulateLatency, throwMockScenario } from "./latency";
import { queryCollection } from "./query";
import type { LogAuditoria, MockCollectionKey, MockDatabase, RolCodigo } from "./types";

export interface MockRepositoryOptions<T extends object> {
	collection: MockCollectionKey;
	idField: keyof T & string;
	idPrefix: string;
	idWidth?: number;
	searchFields?: readonly (keyof T & string)[];
	filterFields?: readonly (keyof T & string)[];
	defaultOrdering?: string;
	auditEntity?: string;
	actorRol?: RolCodigo;
	actorUsuarioId?: number | null;
	onCreate?: (database: MockDatabase, input: Partial<T>) => void;
	onTransition?: (database: MockDatabase, entity: T, action: string, payload?: unknown) => T | void;
}

type AnyRecord = Record<string, unknown>;

export function createMockRepository<
	T extends object,
	TFilters = Record<string, unknown>,
	TCreate = Partial<T>,
	TUpdate = Partial<TCreate>,
>(options: MockRepositoryOptions<T>): Repository<T, TFilters, TCreate, TUpdate> {
	const {
		collection,
		idField,
		idPrefix,
		idWidth = 4,
		searchFields,
		filterFields,
		defaultOrdering,
		auditEntity,
		actorRol = "SIS-O",
		actorUsuarioId = null,
		onCreate,
		onTransition,
	} = options;

	function items(database: MockDatabase): T[] {
		return database[collection] as unknown as T[];
	}

	function findIndex(database: MockDatabase, id: string): number {
		return items(database).findIndex((item) => (item as AnyRecord)[idField] === id);
	}

	function entityId(entity: T): string {
		return String((entity as AnyRecord)[idField]);
	}

	function audit(
		database: MockDatabase,
		operacion: LogAuditoria["operacion"],
		entity: T,
		previous: object | null,
		next: object | null
	): LogAuditoria | null {
		if (!auditEntity) {
			return null;
		}

		return appendAuditLog(database, {
			entidad_tipo: auditEntity,
			entidad_id: entityId(entity),
			operacion,
			actor_rol: actorRol,
			actor_usuario_id: actorUsuarioId,
			valores_anteriores: previous as AnyRecord | null,
			valores_nuevos: next as AnyRecord | null,
		});
	}

	function emitAudit(log: LogAuditoria | null): void {
		if (log) {
			mockEvents.emit("audit.logged", log);
		}
	}

	return {
		async list(filters: QueryParams<TFilters>): Promise<Paginated<T>> {
			await simulateLatency("list");
			throwMockScenario(getMockErrorScenario());

			const result = queryCollection(items(getMockDb()), filters as Record<string, unknown>, {
				searchFields,
				filterFields,
				defaultOrdering,
			});

			return result;
		},

		async getById(id: string): Promise<T> {
			await simulateLatency("list");
			throwMockScenario(getMockErrorScenario());

			const database = getMockDb();
			const index = findIndex(database, id);
			if (index < 0) {
				throw notFoundError(auditEntity ?? String(collection), id);
			}

			return items(database)[index];
		},

		async create(input: TCreate): Promise<T> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			let created!: T;
			const log = mutateMockDb((database) => {
				const collectionItems = items(database);
				const now = new Date().toISOString();
				const payload = { ...(input as AnyRecord) };
				const id =
					typeof payload[idField] === "string" && payload[idField]
						? (payload[idField] as string)
						: nextMockId(
								idPrefix,
								collectionItems.map((item) => entityId(item)),
								idWidth
							);

				if ("creado_en" in payload === false) {
					payload.creado_en = now;
				}
				if ("actualizado_en" in payload === false) {
					payload.actualizado_en = now;
				}

				created = { ...payload, [idField]: id } as unknown as T;
				collectionItems.push(created);
				onCreate?.(database, created as Partial<T>);

				return audit(database, "crear", created, null, created);
			});

			emitAudit(log);
			return created;
		},

		async update(id: string, input: TUpdate): Promise<T> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			let updated!: T;
			const log = mutateMockDb((database) => {
				const collectionItems = items(database);
				const index = findIndex(database, id);
				if (index < 0) {
					throw notFoundError(auditEntity ?? String(collection), id);
				}

				const previous = { ...collectionItems[index] };
				const payload = { ...(input as AnyRecord), [idField]: id };
				if ("actualizado_en" in previous) {
					payload.actualizado_en = new Date().toISOString();
				}

				updated = { ...previous, ...payload } as unknown as T;
				collectionItems[index] = updated;

				return audit(database, "actualizar", updated, previous, updated);
			});

			emitAudit(log);
			return updated;
		},

		async transition(id: string, action: string, payload?: unknown): Promise<T> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			if (!onTransition) {
				throw validationError("Esta entidad no admite transiciones en el modo demo.");
			}

			let transitioned!: T;
			const log = mutateMockDb((database) => {
				const collectionItems = items(database);
				const index = findIndex(database, id);
				if (index < 0) {
					throw notFoundError(auditEntity ?? String(collection), id);
				}

				const previous = { ...collectionItems[index] };
				const result = onTransition(database, collectionItems[index], action, payload);
				const next = (result ?? collectionItems[index]) as T;
				if ("actualizado_en" in next) {
					(next as AnyRecord).actualizado_en = new Date().toISOString();
				}

				collectionItems[index] = next;
				transitioned = next;

				return audit(database, "transicion", next, previous, next);
			});

			emitAudit(log);
			mockEvents.emit("database.changed", undefined);
			return transitioned;
		},

		async remove(id: string): Promise<void> {
			await simulateLatency("mutation");
			throwMockScenario(getMockErrorScenario());

			const log = mutateMockDb((database) => {
				const collectionItems = items(database);
				const index = findIndex(database, id);
				if (index < 0) {
					throw notFoundError(auditEntity ?? String(collection), id);
				}

				const [removed] = collectionItems.splice(index, 1);
				return audit(database, "eliminar", removed, removed, null);
			});

			emitAudit(log);
		},
	};
}
