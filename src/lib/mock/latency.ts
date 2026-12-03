/**
 * Simulated latency and deterministic error scenarios for the mock layer.
 *
 * Latency is enabled by default but disabled in tests via
 * `configureMockLatency({ enabled: false })`. Error scenarios are opt-in:
 * they are never active by default and are not wired to production UI.
 */

import {
	conflictError,
	forbiddenError,
	networkError,
	notFoundError,
	rateLimitError,
	unauthorizedError,
	validationError,
} from "@/lib/data/errors";
import { env } from "@/lib/env";

export type MockLatencyKind = "list" | "mutation";

export type MockErrorScenario =
	| "unauthorized"
	| "forbidden"
	| "not_found"
	| "conflict"
	| "validation"
	| "rate_limit"
	| "network";

export interface MockLatencyConfig {
	enabled: boolean;
	listRange: readonly [number, number];
	mutationRange: readonly [number, number];
	random: () => number;
}

const DEFAULT_CONFIG: MockLatencyConfig = {
	enabled: true,
	listRange: [300, 600],
	mutationRange: [150, 350],
	random: Math.random,
};

let config: MockLatencyConfig = { ...DEFAULT_CONFIG };
let forcedScenario: MockErrorScenario | null = null;

const SCENARIO_PARAM = "mock_error";

export function configureMockLatency(overrides: Partial<MockLatencyConfig>): void {
	config = { ...config, ...overrides };
}

export function resetMockLatencyConfig(): void {
	config = { ...DEFAULT_CONFIG };
}

export function getMockLatencyConfig(): Readonly<MockLatencyConfig> {
	return config;
}

export function getMockLatency(kind: MockLatencyKind): number {
	if (!config.enabled) {
		return 0;
	}

	const [min, max] = kind === "list" ? config.listRange : config.mutationRange;
	const ratio = Math.min(Math.max(config.random(), 0), 1);
	return Math.round(min + ratio * (max - min));
}

export async function simulateLatency(kind: MockLatencyKind): Promise<void> {
	const wait = getMockLatency(kind);
	if (wait <= 0) {
		return;
	}

	await new Promise((resolve) => setTimeout(resolve, wait));
}

export function setMockErrorScenario(scenario: MockErrorScenario | null): void {
	forcedScenario = scenario;
}

export function clearMockErrorScenario(): void {
	forcedScenario = null;
}

/**
 * Resolves the active scenario from an explicit override or, in development,
 * from the `?mock_error=` query param.
 */
export function getMockErrorScenario(): MockErrorScenario | null {
	if (forcedScenario) {
		return forcedScenario;
	}

	if (env.NEXT_PUBLIC_ENV !== "development" || typeof window === "undefined") {
		return null;
	}

	const value = new URLSearchParams(window.location.search).get(SCENARIO_PARAM);
	return isMockErrorScenario(value) ? value : null;
}

export function isMockErrorScenario(value: unknown): value is MockErrorScenario {
	return (
		value === "unauthorized" ||
		value === "forbidden" ||
		value === "not_found" ||
		value === "conflict" ||
		value === "validation" ||
		value === "rate_limit" ||
		value === "network"
	);
}

/**
 * Throws the normalized error matching the scenario, if any.
 */
export function throwMockScenario(scenario: MockErrorScenario | null): void {
	if (!scenario) {
		return;
	}

	switch (scenario) {
		case "unauthorized":
			throw unauthorizedError();
		case "forbidden":
			throw forbiddenError();
		case "not_found":
			throw notFoundError("Recurso", "solicitado");
		case "conflict":
			throw conflictError("El recurso ya existe o entra en conflicto.");
		case "validation":
			throw validationError("Los datos enviados no son válidos.", {
				nombre: ["Este campo es obligatorio."],
			});
		case "rate_limit":
			throw rateLimitError();
		case "network":
			throw networkError();
	}
}
