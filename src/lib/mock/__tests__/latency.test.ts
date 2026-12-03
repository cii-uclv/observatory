import { DataError } from "@/lib/data/errors";

import {
	clearMockErrorScenario,
	configureMockLatency,
	getMockErrorScenario,
	getMockLatency,
	getMockLatencyConfig,
	isMockErrorScenario,
	resetMockLatencyConfig,
	setMockErrorScenario,
	throwMockScenario,
} from "../latency";

describe("mock latency", () => {
	afterEach(() => {
		resetMockLatencyConfig();
		clearMockErrorScenario();
	});

	it("uses deterministic ranges when a random source is injected", () => {
		configureMockLatency({ enabled: true, random: () => 0 });
		expect(getMockLatency("list")).toBe(300);
		expect(getMockLatency("mutation")).toBe(150);

		configureMockLatency({ random: () => 1 });
		expect(getMockLatency("list")).toBe(600);
		expect(getMockLatency("mutation")).toBe(350);
	});

	it("returns zero when latency is disabled", () => {
		configureMockLatency({ enabled: false });
		expect(getMockLatency("list")).toBe(0);
		expect(getMockLatency("mutation")).toBe(0);
	});

	it("exposes the current configuration", () => {
		configureMockLatency({ enabled: false });
		expect(getMockLatencyConfig().enabled).toBe(false);
	});

	it("validates scenario names", () => {
		expect(isMockErrorScenario("validation")).toBe(true);
		expect(isMockErrorScenario("boom")).toBe(false);
	});

	it("resolves forced scenarios", () => {
		setMockErrorScenario("forbidden");
		expect(getMockErrorScenario()).toBe("forbidden");
		clearMockErrorScenario();
		expect(getMockErrorScenario()).toBeNull();
	});

	it("throws normalized errors for each scenario", () => {
		const expectations: Array<[Parameters<typeof throwMockScenario>[0], number, string]> = [
			["unauthorized", 401, "UNAUTHORIZED"],
			["forbidden", 403, "FORBIDDEN"],
			["not_found", 404, "NOT_FOUND"],
			["conflict", 409, "CONFLICT"],
			["validation", 422, "VALIDATION_ERROR"],
			["rate_limit", 429, "RATE_LIMITED"],
			["network", 0, "NETWORK_ERROR"],
		];

		for (const [scenario, status, code] of expectations) {
			try {
				throwMockScenario(scenario);
				throw new Error("Expected a DataError");
			} catch (error) {
				expect(error).toBeInstanceOf(DataError);
				expect((error as DataError).status).toBe(status);
				expect((error as DataError).code).toBe(code);
			}
		}
	});

	it("does nothing when the scenario is null", () => {
		expect(() => throwMockScenario(null)).not.toThrow();
	});
});
