/**
 * In-memory mock database.
 *
 * A single singleton holds the shared snapshot. Without demo mode it is
 * ephemeral (reset on reload); with demo mode `persist.ts` mirrors it into
 * IndexedDB. Business entities are never stored in `localStorage`.
 */

import { createSeedDatabase } from "./seed";
import type { MockDatabase } from "./types";

type DatabaseChangeListener = (database: MockDatabase) => void;

let database: MockDatabase | null = null;
const changeListeners = new Set<DatabaseChangeListener>();

function cloneDatabase(value: MockDatabase): MockDatabase {
	return JSON.parse(JSON.stringify(value)) as MockDatabase;
}

/**
 * Returns the in-memory database, seeding it on first access.
 */
export function getMockDb(): MockDatabase {
	if (!database) {
		database = createSeedDatabase();
	}

	return database;
}

/**
 * Replaces the current snapshot (used by IndexedDB hydration).
 */
export function hydrateMockDb(snapshot: MockDatabase): MockDatabase {
	database = cloneDatabase(snapshot);
	notifyChangeListeners(database);
	return database;
}

/**
 * Resets to the deterministic seed.
 */
export function resetMockDb(): MockDatabase {
	database = createSeedDatabase();
	notifyChangeListeners(database);
	return database;
}

/**
 * Immutable snapshot of the current state.
 */
export function snapshotMockDb(): MockDatabase {
	return cloneDatabase(getMockDb());
}

/**
 * Applies a mutation to the singleton and notifies subscribers.
 */
export function mutateMockDb<T>(mutator: (database: MockDatabase) => T): T {
	const current = getMockDb();
	const result = mutator(current);
	current.updated_at = new Date().toISOString();
	notifyChangeListeners(current);
	return result;
}

export function onMockDbChange(listener: DatabaseChangeListener): () => void {
	changeListeners.add(listener);
	return () => {
		changeListeners.delete(listener);
	};
}

export function clearMockDbChangeListeners(): void {
	changeListeners.clear();
}

function notifyChangeListeners(current: MockDatabase): void {
	for (const listener of changeListeners) {
		listener(current);
	}
}
