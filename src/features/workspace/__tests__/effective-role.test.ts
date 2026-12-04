import {
	EFFECTIVE_ROLE_STORAGE_KEY,
	readStoredEffectiveRole,
	resolveInitialRole,
	writeStoredEffectiveRole,
} from "../lib/effective-role";

function createMemoryStorage() {
	const store = new Map<string, string>();
	return {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => {
			store.set(key, value);
		},
		removeItem: (key: string) => {
			store.delete(key);
		},
		clear: () => {
			store.clear();
		},
	};
}

describe("effective role resolution", () => {
	it("prefers the stored role in demo mode even when absent from real roles", () => {
		expect(
			resolveInitialRole({
				isDemo: true,
				realRoles: ["USR-P"],
				primaryRole: "USR-P",
				storedRole: "GES-I",
			})
		).toBe("GES-I");
	});

	it("falls back to first internal role or USR-P in demo mode without stored role", () => {
		expect(
			resolveInitialRole({
				isDemo: true,
				realRoles: ["USR-P", "INV-E", "ESP-T"],
				primaryRole: null,
				storedRole: null,
			})
		).toBe("INV-E");

		expect(
			resolveInitialRole({
				isDemo: true,
				realRoles: [],
				primaryRole: null,
				storedRole: null,
			})
		).toBe("USR-P");
	});

	it("ignores stored role in production and respects primaryRole and realRoles", () => {
		expect(
			resolveInitialRole({
				isDemo: false,
				realRoles: ["INV-E", "DIR-01"],
				primaryRole: "DIR-01",
				storedRole: "ADM-S",
			})
		).toBe("DIR-E");

		expect(
			resolveInitialRole({
				isDemo: false,
				realRoles: ["ANA-T", "COM-01"],
				primaryRole: "ADM-S",
				storedRole: "ADM-S",
			})
		).toBe("COM-C");

		expect(
			resolveInitialRole({
				isDemo: false,
				realRoles: ["ANA-T"],
				primaryRole: "ANA-T",
				storedRole: "GES-I",
			})
		).toBe("USR-P");
	});
});

describe("effective role sessionStorage persistence", () => {
	const originalWindow = globalThis.window;

	afterEach(() => {
		if (originalWindow === undefined) {
			delete (globalThis as { window?: unknown }).window;
		} else {
			(globalThis as { window?: unknown }).window = originalWindow;
		}
	});

	it("returns null and does not throw when window is unavailable", () => {
		delete (globalThis as { window?: unknown }).window;

		expect(readStoredEffectiveRole()).toBeNull();
		expect(() => writeStoredEffectiveRole("INV-E")).not.toThrow();
	});

	it("persists, reads, normalizes and clears the role in sessionStorage", () => {
		const sessionStorage = createMemoryStorage();
		(globalThis as { window?: unknown }).window = { sessionStorage };

		writeStoredEffectiveRole("ANA-S");
		expect(sessionStorage.getItem(EFFECTIVE_ROLE_STORAGE_KEY)).toBe("ANA-S");
		expect(readStoredEffectiveRole()).toBe("ANA-S");

		sessionStorage.setItem(EFFECTIVE_ROLE_STORAGE_KEY, "DIR-01");
		expect(readStoredEffectiveRole()).toBe("DIR-E");

		sessionStorage.setItem(EFFECTIVE_ROLE_STORAGE_KEY, "ANA-T");
		expect(readStoredEffectiveRole()).toBeNull();

		writeStoredEffectiveRole(null);
		expect(sessionStorage.getItem(EFFECTIVE_ROLE_STORAGE_KEY)).toBeNull();
		expect(readStoredEffectiveRole()).toBeNull();
	});
});
