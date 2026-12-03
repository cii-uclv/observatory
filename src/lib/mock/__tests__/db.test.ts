import {
	clearMockDbChangeListeners,
	getMockDb,
	hydrateMockDb,
	mutateMockDb,
	onMockDbChange,
	resetMockDb,
	snapshotMockDb,
} from "../db";
import { createSeedDatabase, SEED_VERSION } from "../seed";

describe("mock database", () => {
	beforeEach(() => {
		resetMockDb();
		clearMockDbChangeListeners();
	});

	it("creates a deterministic seed", () => {
		const first = createSeedDatabase();
		const second = createSeedDatabase();

		expect(first).toEqual(second);
		expect(first.seed_version).toBe(SEED_VERSION);
	});

	it("contains every canonical active role and excludes ANA-T", () => {
		const codes = createSeedDatabase().roles.map((role) => role.codigo);

		expect(codes).toEqual(
			expect.arrayContaining([
				"ADM-S",
				"DIR-E",
				"ANA-S",
				"GES-I",
				"ESP-T",
				"COM-C",
				"INV-E",
				"USR-P",
				"SIS-O",
			])
		);
		expect(codes).not.toContain("ANA-T");
	});

	it("includes at least one multirole demo user", () => {
		const multirole = createSeedDatabase().usuarios.find((user) => user.roles.length > 1);

		expect(multirole?.roles).toEqual(expect.arrayContaining(["INV-E", "ESP-T", "USR-P"]));
	});

	it("seeds requests in varied states, sources and notifications", () => {
		const database = createSeedDatabase();

		expect(new Set(database.solicitudes.map((item) => item.estado)).size).toBeGreaterThan(1);
		expect(database.fuentes.some((item) => item.es_preliminar)).toBe(true);
		expect(database.notificaciones.some((item) => item.leida)).toBe(true);
		expect(database.notificaciones.some((item) => !item.leida)).toBe(true);
		expect(database.logs_auditoria.length).toBeGreaterThan(0);
	});

	it("resets to the seed after mutations", () => {
		mutateMockDb((database) => {
			database.solicitudes.pop();
		});

		expect(getMockDb().solicitudes).toHaveLength(createSeedDatabase().solicitudes.length - 1);
		resetMockDb();
		expect(getMockDb().solicitudes).toHaveLength(createSeedDatabase().solicitudes.length);
	});

	it("returns isolated snapshots", () => {
		const snapshot = snapshotMockDb();
		const originalName = snapshot.solicitudes[0].titulo;

		snapshot.solicitudes[0].titulo = "mutado";

		expect(getMockDb().solicitudes[0].titulo).toBe(originalName);
	});

	it("notifies change listeners on mutation, hydration and reset", () => {
		const listener = jest.fn();
		onMockDbChange(listener);

		mutateMockDb(() => undefined);
		hydrateMockDb(createSeedDatabase());
		resetMockDb();

		expect(listener).toHaveBeenCalledTimes(3);
	});
});
