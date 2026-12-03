/**
 * Normalized data errors.
 *
 * The mock and the future HTTP adapter must reject with the same shape so UI
 * error states are source-agnostic. The contract describes `{ detail, code,
 * fields }`; `status` is kept for HTTP-like branching.
 */

export type DataErrorStatus = 0 | 400 | 401 | 403 | 404 | 409 | 422 | 429 | 500;

export type DataErrorFields = Record<string, string[]>;

export interface DataErrorInit {
	status: DataErrorStatus;
	code: string;
	detail: string;
	fields?: DataErrorFields;
	cause?: unknown;
}

export class DataError extends Error {
	readonly status: DataErrorStatus;
	readonly code: string;
	readonly detail: string;
	readonly fields: DataErrorFields;
	readonly cause?: unknown;

	constructor({ status, code, detail, fields, cause }: DataErrorInit) {
		super(detail);
		this.name = "DataError";
		this.status = status;
		this.code = code;
		this.detail = detail;
		this.fields = fields ?? {};
		this.cause = cause;
	}

	hasFieldErrors(): boolean {
		return Object.keys(this.fields).length > 0;
	}

	toJSON(): Omit<DataErrorInit, "cause"> {
		return {
			status: this.status,
			code: this.code,
			detail: this.detail,
			fields: this.fields,
		};
	}
}

export function isDataError(error: unknown): error is DataError {
	return error instanceof DataError;
}

export function createDataError(
	status: DataErrorStatus,
	code: string,
	detail: string,
	fields?: DataErrorFields
): DataError {
	return new DataError({ status, code, detail, fields });
}

/**
 * Normalizes arbitrary thrown values into a `DataError`.
 */
export function normalizeDataError(error: unknown): DataError {
	if (isDataError(error)) {
		return error;
	}

	if (error instanceof Error) {
		return new DataError({
			status: 500,
			code: "UNKNOWN_ERROR",
			detail: error.message,
			cause: error,
		});
	}

	return new DataError({
		status: 500,
		code: "UNKNOWN_ERROR",
		detail: "Ha ocurrido un error inesperado.",
		cause: error,
	});
}

export function notFoundError(entity: string, id: string): DataError {
	return createDataError(404, "NOT_FOUND", `${entity} "${id}" no existe.`);
}

export function conflictError(detail: string, fields?: DataErrorFields): DataError {
	return createDataError(409, "CONFLICT", detail, fields);
}

export function validationError(detail: string, fields?: DataErrorFields): DataError {
	return createDataError(422, "VALIDATION_ERROR", detail, fields);
}

export function forbiddenError(
	detail = "No tienes permisos para realizar esta acción."
): DataError {
	return createDataError(403, "FORBIDDEN", detail);
}

export function unauthorizedError(
	detail = "Tu sesión ha expirado. Inicia sesión de nuevo."
): DataError {
	return createDataError(401, "UNAUTHORIZED", detail);
}

export function rateLimitError(
	detail = "Demasiadas solicitudes. Inténtalo de nuevo más tarde."
): DataError {
	return createDataError(429, "RATE_LIMITED", detail);
}

export function networkError(detail = "No pudimos conectar con el servidor."): DataError {
	return createDataError(0, "NETWORK_ERROR", detail);
}
