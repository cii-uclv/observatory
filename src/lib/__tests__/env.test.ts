import { PUBLIC_ENV_KEYS, readPublicEnvSource, resolveEnv, resolveEnvFlags } from "@/lib/env";

const baseSource = {
	NEXT_PUBLIC_API_URL: "/api",
	NEXT_PUBLIC_APP_NAME: "Observatory",
	NEXT_PUBLIC_APP_VERSION: "0.1.0",
	NEXT_PUBLIC_ENV: "development",
	NEXT_PUBLIC_DEBUG: "false",
	NEXT_PUBLIC_DATA_SOURCE: "mock",
	NEXT_PUBLIC_DEMO_MODE: "true",
	NEXT_PUBLIC_INV_E_REQUESTS_DEMO: "true",
};

describe("environment resolution", () => {
	it("exposes a static public snapshot with every declared key", () => {
		const snapshot = readPublicEnvSource();

		expect(Object.keys(snapshot).sort()).toEqual([...PUBLIC_ENV_KEYS].sort());
	});

	it("reads the data source and demo flag from raw strings", () => {
		const resolved = resolveEnv({ ...baseSource, NEXT_PUBLIC_DATA_SOURCE: "http" });
		const flags = resolveEnvFlags(resolved);

		expect(resolved.NEXT_PUBLIC_DATA_SOURCE).toBe("http");
		expect(flags.isMockDataSource).toBe(false);
		expect(flags.isDemoMode).toBe(false);
	});

	it("enables demo only with the flag and the mock source", () => {
		const mockFlags = resolveEnvFlags(resolveEnv(baseSource));
		expect(mockFlags.isMockDataSource).toBe(true);
		expect(mockFlags.demoMode).toBe(true);
		expect(mockFlags.isDemoMode).toBe(true);

		const httpFlags = resolveEnvFlags(
			resolveEnv({ ...baseSource, NEXT_PUBLIC_DATA_SOURCE: "http" })
		);
		expect(httpFlags.demoMode).toBe(true);
		expect(httpFlags.isDemoMode).toBe(false);
	});

	it("keeps demo disabled by default", () => {
		const resolved = resolveEnv({});
		const flags = resolveEnvFlags(resolved);

		expect(resolved.NEXT_PUBLIC_DATA_SOURCE).toBe("mock");
		expect(flags.isDemoMode).toBe(false);
	});

	it("rejects invalid public values", () => {
		const consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);

		expect(() => resolveEnv({ ...baseSource, NEXT_PUBLIC_DATA_SOURCE: "invalid" })).toThrow(
			"Invalid environment variables"
		);

		consoleError.mockRestore();
	});
});
