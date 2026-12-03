/**
 * Data layer results and query primitives.
 *
 * Repositories return the same pagination envelope the backend contract uses
 * (`count`, `next`, `previous`, `results`) so switching from mock to HTTP does
 * not change the UI contract.
 */

export interface Paginated<T> {
	count: number;
	next: string | null;
	previous: string | null;
	results: T[];
}

export interface ListParams {
	page?: number;
	page_size?: number;
	ordering?: string;
	search?: string;
}

export type QueryParams<TFilters = Record<string, unknown>> = ListParams & TFilters;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export function normalizePagination(
	page?: number,
	pageSize?: number
): {
	page: number;
	pageSize: number;
} {
	const safePage = Number.isFinite(page) && page && page > 0 ? Math.floor(page) : 1;
	const requestedSize =
		Number.isFinite(pageSize) && pageSize && pageSize > 0
			? Math.floor(pageSize)
			: DEFAULT_PAGE_SIZE;

	return {
		page: safePage,
		pageSize: Math.min(Math.max(requestedSize, 1), MAX_PAGE_SIZE),
	};
}

export function paginate<T>(items: readonly T[], page?: number, pageSize?: number): Paginated<T> {
	const { page: safePage, pageSize: safePageSize } = normalizePagination(page, pageSize);
	const start = (safePage - 1) * safePageSize;
	const end = start + safePageSize;

	return {
		count: items.length,
		next: null,
		previous: null,
		results: items.slice(start, end),
	};
}
