/**
 * Generic filtering, search, ordering and pagination for mock collections.
 *
 * Mirrors the query conventions of the backend contract:
 * - `search` over the configured text fields
 * - field filters by exact value (arrays match by intersection)
 * - `ordering=-field,other`
 * - `page` / `page_size` (max 100)
 */

import { paginate, type Paginated } from "@/lib/data/result";

export interface QueryOptions<T> {
	searchFields?: readonly (keyof T & string)[];
	filterFields?: readonly (keyof T & string)[];
	defaultOrdering?: string;
}

const RESERVED_PARAMS = new Set(["page", "page_size", "ordering", "search"]);

export function queryCollection<T extends object>(
	items: readonly T[],
	params: Record<string, unknown> = {},
	options: QueryOptions<T> = {}
): Paginated<T> {
	let result = [...items];

	const filters = resolveFilters(params, options.filterFields);
	result = result.filter((item) => matchesFilters(item, filters));

	const search = typeof params.search === "string" ? params.search.trim() : "";
	if (search && options.searchFields?.length) {
		const needle = search.toLocaleLowerCase();
		result = result.filter((item) =>
			options.searchFields?.some((field) => {
				const value = item[field];
				return typeof value === "string" && value.toLocaleLowerCase().includes(needle);
			})
		);
	}

	const ordering = typeof params.ordering === "string" ? params.ordering : options.defaultOrdering;
	if (ordering) {
		result = sortItems(result, ordering);
	}

	return paginate(
		result,
		typeof params.page === "number" ? params.page : undefined,
		typeof params.page_size === "number" ? params.page_size : undefined
	);
}

function resolveFilters<T extends object>(
	params: Record<string, unknown>,
	filterFields?: readonly (keyof T & string)[]
): Map<string, unknown> {
	const filters = new Map<string, unknown>();

	for (const [key, value] of Object.entries(params)) {
		if (RESERVED_PARAMS.has(key) || value === undefined || value === null || value === "") {
			continue;
		}

		if (filterFields && !filterFields.includes(key as keyof T & string)) {
			continue;
		}

		filters.set(key, value);
	}

	return filters;
}

function matchesFilters<T extends object>(item: T, filters: Map<string, unknown>): boolean {
	for (const [key, expected] of filters) {
		const value = (item as Record<string, unknown>)[key];

		if (Array.isArray(expected)) {
			if (Array.isArray(value)) {
				const hasMatch = value.some((entry) => expected.includes(entry));
				if (!hasMatch) {
					return false;
				}
			} else if (!expected.includes(value)) {
				return false;
			}
			continue;
		}

		if (Array.isArray(value)) {
			if (!value.includes(expected)) {
				return false;
			}
			continue;
		}

		if (value !== expected) {
			return false;
		}
	}

	return true;
}

export function sortItems<T extends object>(items: readonly T[], ordering: string): T[] {
	const criteria = ordering
		.split(",")
		.map((part) => part.trim())
		.filter(Boolean)
		.map((part) => ({
			field: part.startsWith("-") ? part.slice(1) : part,
			direction: part.startsWith("-") ? -1 : 1,
		}));

	return [...items].sort((left, right) => {
		for (const { field, direction } of criteria) {
			const comparison = compareValues(
				(left as Record<string, unknown>)[field],
				(right as Record<string, unknown>)[field]
			);
			if (comparison !== 0) {
				return comparison * direction;
			}
		}

		return 0;
	});
}

function compareValues(left: unknown, right: unknown): number {
	if (left === right) {
		return 0;
	}

	if (left === null || left === undefined) {
		return -1;
	}

	if (right === null || right === undefined) {
		return 1;
	}

	if (typeof left === "number" && typeof right === "number") {
		return left - right;
	}

	if (typeof left === "boolean" && typeof right === "boolean") {
		return left === right ? 0 : left ? 1 : -1;
	}

	return String(left).localeCompare(String(right), "es", { numeric: true });
}
