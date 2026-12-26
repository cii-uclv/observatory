import { PUBLIC_ENV_KEYS, readPublicEnvSource, resolveEnv, resolveEnvFlags } from "@/lib/env";

const baseSource = {
	NEXT_PUBLIC_API_URL: "/api",
	NEXT_PUBLIC_APP_NAME: "Observatory",
	NEXT_PUBLIC_APP_VERSION: "0.1.0",
	NEXT_PUBLIC_ENV: "development",
	NEXT_PUBLIC_DEBUG: "false",
};

describe("environment resolution", () => {
	it("exposes a static public snapshot with every declared key", () => {
		const snapshot = readPublicEnvSource();

		expect(Object.keys(snapshot).sort()).toEqual([...PUBLIC_ENV_KEYS].sort());
	});

	it("derives environment flags from validated values", () => {
		const flags = resolveEnvFlags(resolveEnv({ ...baseSource, NEXT_PUBLIC_DEBUG: "true" }));

		expect(flags.isDevelopment).toBe(true);
		expect(flags.isDebug).toBe(true);
		expect(flags.isProduction).toBe(false);
	});

	it("applies defaults when optional public values are absent", () => {
		const resolved = resolveEnv({});

		expect(resolved.NEXT_PUBLIC_API_URL).toBe("/api");
		expect(resolved.NEXT_PUBLIC_ENV).toBe("development");
	});
});
