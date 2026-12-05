/**
 * Mock data layer entry points.
 *
 * `initializeMockData()` wires the deterministic seed with the optional
 * IndexedDB snapshot under `DEMO_MODE`. Repositories call `getMockDb()`
 * directly and work with the ephemeral seed when demo mode is off.
 */

import { isDemoMode } from "@/lib/env";

import { getMockDb, hydrateMockDb, onMockDbChange, resetMockDb } from "./db";
import {
	clearSnapshot,
	createDebouncedSnapshotPersister,
	loadSnapshot,
	saveSnapshot,
	SNAPSHOT_VERSION,
} from "./persist";
import { SEED_VERSION } from "./seed";
import type { MockDatabase } from "./types";

let initialized = false;
let persistenceUnsubscribe: (() => void) | null = null;

export async function initializeMockData(): Promise<MockDatabase> {
	if (initialized) {
		return getMockDb();
	}

	if (!isDemoMode) {
		initialized = true;
		return getMockDb();
	}

	const snapshot = await loadSnapshot().catch(() => null);
	const compatible =
		snapshot !== null &&
		snapshot.version === SNAPSHOT_VERSION &&
		snapshot.seed_version === SEED_VERSION;

	if (compatible) {
		hydrateMockDb(snapshot.database);
	} else {
		resetMockDb();
		await saveSnapshot(getMockDb()).catch(() => undefined);
	}

	if (!persistenceUnsubscribe) {
		const persist = createDebouncedSnapshotPersister();
		persistenceUnsubscribe = onMockDbChange(persist);
	}

	initialized = true;
	return getMockDb();
}

/**
 * Restores the deterministic seed while keeping the current session.
 */
export async function resetDemoData(): Promise<MockDatabase> {
	resetMockDb();
	if (isDemoMode) {
		await saveSnapshot(getMockDb()).catch(() => undefined);
	}
	return getMockDb();
}

/**
 * Clears the IndexedDB snapshot and restores the seed without re-saving it.
 */
export async function clearDemoData(): Promise<MockDatabase> {
	if (persistenceUnsubscribe) {
		persistenceUnsubscribe();
		persistenceUnsubscribe = null;
	}

	await clearSnapshot().catch(() => undefined);
	resetMockDb();

	if (isDemoMode) {
		const persist = createDebouncedSnapshotPersister();
		persistenceUnsubscribe = onMockDbChange(persist);
	}

	return getMockDb();
}

export { getMockDb, mutateMockDb, onMockDbChange, resetMockDb, snapshotMockDb } from "./db";
export { MockEventBus, type MockEventMap, type MockEventName, mockEvents } from "./events";
export {
	appendAuditLog,
	appendNotification,
	type CreateAuditLogInput,
	type CreateNotificationInput,
	emitAuditLog,
	emitNotification,
	onMockEvent,
} from "./hooks";
export { formatMockId, nextMockId, parseMockId } from "./ids";
export {
	clearMockErrorScenario,
	configureMockLatency,
	getMockErrorScenario,
	getMockLatency,
	getMockLatencyConfig,
	isMockErrorScenario,
	type MockErrorScenario,
	type MockLatencyConfig,
	type MockLatencyKind,
	resetMockLatencyConfig,
	setMockErrorScenario,
	simulateLatency,
	throwMockScenario,
} from "./latency";
export {
	clearSnapshot,
	createDebouncedSnapshotPersister,
	isIndexedDbAvailable,
	loadSnapshot,
	saveSnapshot,
	SNAPSHOT_VERSION,
} from "./persist";
export { queryCollection, type QueryOptions, sortItems } from "./query";
export { createMockRepository, type MockRepositoryOptions } from "./repository";
export { createSeedDatabase, SEED_VERSION } from "./seed";
export type {
	CatalogoItem,
	Catalogos,
	DiaSemanaCodigo,
	EstadoRecursoCodigo,
	EstadoSolicitudCodigo,
	EstadoSolicitudRolCodigo,
	Fuente,
	HistorialSolicitud,
	HistorialSolicitudRol,
	InfoInvestigadorExterno,
	LogAuditoria,
	MockCollectionKey,
	MockDatabase,
	MockSnapshot,
	Notificacion,
	OperacionAuditoria,
	OrigenDato,
	PerfilUsuario,
	PeriodicidadCodigo,
	Permiso,
	PreferenciaNotificacionCodigo,
	PrioridadCodigo,
	Rol,
	RolCodigo,
	RolPermiso,
	Solicitud,
	SolicitudRol,
	TipoEventoNotificacion,
	UsuarioDemo,
	UsuarioRol,
} from "./types";
