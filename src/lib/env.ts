/**
 * Environment Variables Management
 *
 * Centralized, type-safe environment variable validation using Zod.
 * This ensures all required environment variables are present and valid
 * before the application starts.
 *
 * Security Best Practices:
 * - Never access process.env directly outside this file
 * - All variables are validated at runtime
 * - Clear error messages in development
 * - Type-safe exports
 *
 * Usage:
 * ```ts
 * import { env } from '@/lib/env';
 * const apiUrl = env.NEXT_PUBLIC_API_URL;
 * ```
 */

import { z } from "zod";

/**
 * Environment variable schema
 *
 * Separates public (NEXT_PUBLIC_*) and private (server-only) variables.
 * Public variables are exposed to the browser.
 * Private variables are only available on the server.
 */
const envSchema = z.object({
	// ========================================================================
	// Public Environment Variables (exposed to browser)
	// ========================================================================

	/**
	 * Base URL for the API
	 * Used in both Server and Client Components
	 * @example "https://api.example.com" or "/api" for relative URLs
	 */
	NEXT_PUBLIC_API_URL: z.string().url().or(z.string().startsWith("/")).default("/api"),

	/**
	 * Application name
	 * Used for branding, titles, etc.
	 */
	NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Observatory"),

	/**
	 * Application version
	 * Used for debugging, version display, etc.
	 */
	NEXT_PUBLIC_APP_VERSION: z.string().default("0.1.0"),

	/**
	 * Environment name
	 * Used to determine which environment we're running in
	 * @example "development" | "staging" | "production"
	 */
	NEXT_PUBLIC_ENV: z.enum(["development", "staging", "production"]).default("development"),

	/**
	 * Enable debug mode
	 * Shows additional logging and debugging information
	 */
	NEXT_PUBLIC_DEBUG: z
		.string()
		.optional()
		.transform((val) => val === "true" || val === "1"),

	/**
	 * Data source for domain repositories.
	 *
	 * The canonical name is exposed below as `DATA_SOURCE`. The public prefix
	 * is only needed so Next.js inlines the value in the browser bundle; app
	 * code must never read `process.env` nor this key directly.
	 *
	 * @default "mock"
	 */
	NEXT_PUBLIC_DATA_SOURCE: z.enum(["mock", "http"]).default("mock"),

	/**
	 * Demo mode flag.
	 *
	 * Enables the test role selector and the temporary IndexedDB snapshot.
	 * Only effective when `DATA_SOURCE` is `mock` and it is never enabled by
	 * default. The canonical name is exposed below as `DEMO_MODE`.
	 *
	 * @default false
	 */
	NEXT_PUBLIC_DEMO_MODE: z
		.string()
		.optional()
		.transform((val) => val === "true" || val === "1"),

	/**
	 * Enables the INV-E request simulation UI.
	 *
	 * Defaults to `true` so the demo flow stays visible unless explicitly
	 * disabled with `NEXT_PUBLIC_INV_E_REQUESTS_DEMO=false`.
	 */
	NEXT_PUBLIC_INV_E_REQUESTS_DEMO: z
		.string()
		.optional()
		.transform((val) => val !== "false"),

	// ========================================================================
	// Private Environment Variables (server-only)
	// ========================================================================

	/**
	 * Database connection string
	 * NEVER expose this to the client
	 * @example "postgresql://user:password@localhost:5432/dbname"
	 */
	DATABASE_URL: z.string().url().optional(),

	/**
	 * NextAuth secret
	 * Used for encrypting JWT tokens and sessions
	 * Generate with: openssl rand -base64 32
	 */
	NEXTAUTH_SECRET: z.string().min(32).optional(),

	/**
	 * NextAuth URL
	 * Base URL of your application
	 * @example "https://example.com"
	 */
	NEXTAUTH_URL: z.string().url().optional(),

	/**
	 * API key for external services
	 * Example: Stripe, SendGrid, etc.
	 */
	API_KEY: z.string().min(1).optional(),

	/**
	 * Email service configuration
	 * SMTP server URL or service API key
	 */
	EMAIL_SERVICE_URL: z.string().url().optional(),

	/**
	 * Redis connection string (if using Redis)
	 * @example "redis://localhost:6379"
	 */
	REDIS_URL: z.string().url().optional(),

	/**
	 * Sentry DSN for error tracking
	 * @example "https://xxx@xxx.ingest.sentry.io/xxx"
	 */
	SENTRY_DSN: z.string().url().optional(),

	/**
	 * Logging level
	 * @example "debug" | "info" | "warn" | "error"
	 */
	LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

/**
 * Type inference from schema
 * Use this type when you need the environment variable types
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Environment source: either the full server `process.env` or the static
 * public snapshot used in the browser. Values are raw strings.
 */
export type EnvSource = Record<string, string | undefined>;

/**
 * Public keys that must reach the browser.
 *
 * Keep in sync with the `NEXT_PUBLIC_*` fields of `envSchema`. A runtime check
 * below fails fast if this list and the schema drift apart.
 */
export const PUBLIC_ENV_KEYS = [
	"NEXT_PUBLIC_API_URL",
	"NEXT_PUBLIC_APP_NAME",
	"NEXT_PUBLIC_APP_VERSION",
	"NEXT_PUBLIC_ENV",
	"NEXT_PUBLIC_DEBUG",
	"NEXT_PUBLIC_DATA_SOURCE",
	"NEXT_PUBLIC_DEMO_MODE",
	"NEXT_PUBLIC_INV_E_REQUESTS_DEMO",
] as const;

export type PublicEnvKey = (typeof PUBLIC_ENV_KEYS)[number];

export type PublicEnvSource = Record<PublicEnvKey, string | undefined>;

/**
 * Reads the public environment through STATIC property accesses.
 *
 * IMPORTANT: do not replace this with `process.env`. Next.js/Turbopack only
 * inline literal `process.env.NEXT_PUBLIC_*` expressions. Handing the whole
 * object to the parser makes the browser read the empty `process` polyfill,
 * silently falling back to defaults (disabling demo mode and, in the future,
 * pinning `DATA_SOURCE` to `mock` even when `http` is configured).
 */
export function readPublicEnvSource(): PublicEnvSource {
	return {
		NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
		NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
		NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
		NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV,
		NEXT_PUBLIC_DEBUG: process.env.NEXT_PUBLIC_DEBUG,
		NEXT_PUBLIC_DATA_SOURCE: process.env.NEXT_PUBLIC_DATA_SOURCE,
		NEXT_PUBLIC_DEMO_MODE: process.env.NEXT_PUBLIC_DEMO_MODE,
		NEXT_PUBLIC_INV_E_REQUESTS_DEMO: process.env.NEXT_PUBLIC_INV_E_REQUESTS_DEMO,
	};
}

/**
 * Returns the raw environment source for the current runtime: the full
 * `process.env` on the server, the static public snapshot in the browser.
 */
export function readEnvSource(): EnvSource {
	if (typeof window === "undefined") {
		return process.env;
	}

	return readPublicEnvSource();
}

/**
 * Validated environment resolver.
 *
 * Pure and injectable so tests can exercise both server and browser shapes
 * without relying on the real process environment.
 *
 * @throws {Error} If validation fails, throws a clear error message
 */
export function resolveEnv(source: EnvSource): Env {
	// In development, show helpful error messages
	const isDev = source.NODE_ENV === "development";

	try {
		return envSchema.parse(source);
	} catch (error) {
		if (error instanceof z.ZodError) {
			const missingVars = (
				error.issues as Array<{
					code: string;
					received?: string;
					path: (string | number)[];
					message: string;
				}>
			)
				.filter((err) => err.code === "invalid_type" && err.received === "undefined")
				.map((err) => `  - ${err.path.join(".")}: ${err.message}`)
				.join("\n");

			const invalidVars = (
				error.issues as Array<{
					code: string;
					received?: string;
					path: (string | number)[];
					message: string;
				}>
			)
				.map((err) => `  - ${err.path.join(".")}: ${err.message}`)
				.join("\n");

			let errorMessage = "\n❌ Invalid environment variables:\n\n";

			if (missingVars) {
				errorMessage += "Missing required variables:\n";
				errorMessage += missingVars;
				errorMessage += "\n\n";
			}

			if (invalidVars) {
				errorMessage += "Invalid variable values:\n";
				errorMessage += invalidVars;
				errorMessage += "\n\n";
			}

			if (isDev) {
				errorMessage += "💡 Tip: Copy .env.example to .env.local and fill in the values.\n";
				errorMessage += "   See .env.example for documentation of each variable.\n\n";
			}

			errorMessage += "For more information, see: src/lib/env.ts\n";

			console.error(errorMessage);
			throw new Error("Invalid environment variables");
		}

		throw error;
	}
}

/**
 * Ensures the static browser snapshot covers exactly the public schema keys.
 * Catches the "added a NEXT_PUBLIC_* but forgot the snapshot" regression.
 */
function assertPublicEnvSnapshotInSync(): void {
	const schemaPublicKeys = Object.keys(envSchema.shape)
		.filter((key) => key.startsWith("NEXT_PUBLIC_"))
		.sort();
	const snapshotKeys = Object.keys(readPublicEnvSource()).sort();

	const missing = schemaPublicKeys.filter((key) => !snapshotKeys.includes(key));
	const extra = snapshotKeys.filter((key) => !schemaPublicKeys.includes(key));

	if (missing.length > 0 || extra.length > 0) {
		throw new Error(
			"[env] Public environment snapshot is out of sync with envSchema. " +
				`Missing: ${missing.join(", ") || "none"}. Extra: ${extra.join(", ") || "none"}. ` +
				"Update readPublicEnvSource() and PUBLIC_ENV_KEYS."
		);
	}
}

assertPublicEnvSnapshotInSync();

/**
 * Validated environment variables
 *
 * This is the single source of truth for environment variables.
 * Always import and use this instead of process.env.
 *
 * @example
 * ```ts
 * import { env } from '@/lib/env';
 *
 * // Public variable (available in browser)
 * const apiUrl = env.NEXT_PUBLIC_API_URL;
 *
 * // Private variable (server-only)
 * const dbUrl = env.DATABASE_URL; // Only works in Server Components/API routes
 * ```
 */
export const env = resolveEnv(readEnvSource());

export interface EnvFlags {
	isDevelopment: boolean;
	isStaging: boolean;
	isProduction: boolean;
	isDebug: boolean;
	dataSource: Env["NEXT_PUBLIC_DATA_SOURCE"];
	isMockDataSource: boolean;
	demoMode: boolean;
	isDemoMode: boolean;
}

/**
 * Pure flag derivation, injectable in tests.
 */
export function resolveEnvFlags(resolved: Env): EnvFlags {
	const dataSource = resolved.NEXT_PUBLIC_DATA_SOURCE;
	const isMockDataSource = dataSource === "mock";
	const demoMode = resolved.NEXT_PUBLIC_DEMO_MODE === true;

	return {
		isDevelopment: resolved.NEXT_PUBLIC_ENV === "development",
		isStaging: resolved.NEXT_PUBLIC_ENV === "staging",
		isProduction: resolved.NEXT_PUBLIC_ENV === "production",
		isDebug: resolved.NEXT_PUBLIC_DEBUG === true,
		dataSource,
		isMockDataSource,
		demoMode,
		isDemoMode: demoMode && isMockDataSource,
	};
}

const flags = resolveEnvFlags(env);

/**
 * Helper to check if we're in a specific environment
 */
export const isDevelopment = flags.isDevelopment;
export const isStaging = flags.isStaging;
export const isProduction = flags.isProduction;

/**
 * Helper to check if debug mode is enabled
 */
export const isDebug = flags.isDebug;

/**
 * Data source used by domain repositories.
 *
 * - `mock`: every domain except auth reads from `src/lib/mock`.
 * - `http`: future adapter connected to the backend contract.
 *
 * Only `src/lib/env.ts` reads the underlying environment value.
 */
export const DATA_SOURCE = flags.dataSource;

/**
 * Whether domain repositories use the mock data source.
 */
export const isMockDataSource = flags.isMockDataSource;

/**
 * Demo flag as declared in the environment (without combining it with the
 * data source). Prefer `isDemoMode` in application code.
 */
export const DEMO_MODE = flags.demoMode;

/**
 * Effective demo mode: requires both the flag and the mock data source.
 * Controls the test role selector and the IndexedDB snapshot.
 */
export const isDemoMode = flags.isDemoMode;

/**
 * Enables the INV-E request simulation UI.
 */
export const INV_E_REQUESTS_DEMO = env.NEXT_PUBLIC_INV_E_REQUESTS_DEMO;

/**
 * Module-level resolution above already validates the environment for the
 * current runtime (full server env or the static browser snapshot), so no
 * second validation pass is needed.
 */
