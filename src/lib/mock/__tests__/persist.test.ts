import { createSnapshot, isIndexedDbAvailable, loadSnapshot } from "../persist";
import { createSeedDatabase, SEED_VERSION } from "../seed";

describe("demo persistence", () => {
	it("reports IndexedDB availability without throwing in Node", async () => {
		expect(typeof isIndexedDbAvailable()).toBe("boolean");
		await expect(loadSnapshot()).resolves.toBeNull();
	});

	it("builds a versioned snapshot from the seed", () => {
		const database = createSeedDatabase();
		const snapshot = createSnapshot(database);

		expect(snapshot.version).toBe(1);
		expect(snapshot.seed_version).toBe(SEED_VERSION);
		expect(snapshot.database.solicitudes).toHaveLength(database.solicitudes.length);
	});
});
