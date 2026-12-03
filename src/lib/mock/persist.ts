/**
 * Temporary demo persistence in IndexedDB.
 *
 * Only active under `DEMO_MODE`. Stores a single versioned snapshot so data
 * created in one role is visible after a reload and from other roles.
 * `localStorage` is intentionally not used for business entities.
 */

import type { MockDatabase, MockSnapshot } from "./types";

const DATABASE_NAME = "observatorio-demo";
const DATABASE_VERSION = 1;
const STORE_NAME = "snapshots";
const SNAPSHOT_KEY = "current";

export const SNAPSHOT_VERSION = 1;

export function isIndexedDbAvailable(): boolean {
	return typeof indexedDB !== "undefined";
}

function openDatabase(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		if (!isIndexedDbAvailable()) {
			reject(new Error("IndexedDB is not available in this environment."));
			return;
		}

		const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(STORE_NAME)) {
				db.createObjectStore(STORE_NAME);
			}
		};

		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed."));
	});
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
	return new Promise((resolve, reject) => {
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
	});
}

export function createSnapshot(database: MockDatabase): MockSnapshot {
	return {
		version: SNAPSHOT_VERSION,
		seed_version: database.seed_version,
		updated_at: database.updated_at,
		database,
	};
}

export async function loadSnapshot(): Promise<MockSnapshot | null> {
	if (!isIndexedDbAvailable()) {
		return null;
	}

	const db = await openDatabase();
	try {
		const transaction = db.transaction(STORE_NAME, "readonly");
		const store = transaction.objectStore(STORE_NAME);
		const snapshot = await requestResult<MockSnapshot | undefined>(store.get(SNAPSHOT_KEY));
		return snapshot ?? null;
	} finally {
		db.close();
	}
}

export async function saveSnapshot(database: MockDatabase): Promise<void> {
	if (!isIndexedDbAvailable()) {
		return;
	}

	const db = await openDatabase();
	try {
		const transaction = db.transaction(STORE_NAME, "readwrite");
		const store = transaction.objectStore(STORE_NAME);
		await requestResult(store.put(createSnapshot(database), SNAPSHOT_KEY));
	} finally {
		db.close();
	}
}

export async function clearSnapshot(): Promise<void> {
	if (!isIndexedDbAvailable()) {
		return;
	}

	const db = await openDatabase();
	try {
		const transaction = db.transaction(STORE_NAME, "readwrite");
		const store = transaction.objectStore(STORE_NAME);
		await requestResult(store.delete(SNAPSHOT_KEY));
	} finally {
		db.close();
	}
}

/**
 * Debounced writer for rapid mutations. Failures are ignored on purpose:
 * persistence is best-effort and must never break the in-memory demo.
 */
export function createDebouncedSnapshotPersister(delay = 250): (database: MockDatabase) => void {
	let timer: ReturnType<typeof setTimeout> | null = null;
	let pending: MockDatabase | null = null;

	const flush = () => {
		const database = pending;
		pending = null;
		timer = null;

		if (database) {
			void saveSnapshot(database).catch(() => undefined);
		}
	};

	return (database: MockDatabase) => {
		pending = database;
		if (timer) {
			clearTimeout(timer);
		}
		timer = setTimeout(flush, delay);
	};
}
