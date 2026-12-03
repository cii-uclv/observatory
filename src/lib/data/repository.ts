/**
 * Generic repository contract.
 *
 * Screens and hooks depend on this interface, never on the concrete source.
 * A feature implements it twice (`service/mock.ts` and `service/http.ts`) and
 * a factory decides which one to instantiate.
 */

import type { Paginated, QueryParams } from "./result";

export interface Repository<
	TEntity,
	TFilters = Record<string, unknown>,
	TCreate = Partial<TEntity>,
	TUpdate = Partial<TCreate>,
> {
	list(filters: QueryParams<TFilters>): Promise<Paginated<TEntity>>;
	getById(id: string): Promise<TEntity>;
	create(input: TCreate): Promise<TEntity>;
	update(id: string, input: TUpdate): Promise<TEntity>;
	transition(id: string, action: string, payload?: unknown): Promise<TEntity>;
	remove(id: string): Promise<void>;
}

/**
 * Optional feature-level contract for a domain repository factory.
 */
export interface RepositoryFactory<
	TEntity,
	TFilters = Record<string, unknown>,
	TCreate = Partial<TEntity>,
	TUpdate = Partial<TCreate>,
> {
	(): Repository<TEntity, TFilters, TCreate, TUpdate>;
}
