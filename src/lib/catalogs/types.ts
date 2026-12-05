import type { Paginated } from "@/lib/data";
import type { CatalogoItem, Catalogos, LogAuditoria, RolCodigo } from "@/lib/mock";

/**
 * Catalog collections exposed by M17. Mirrors the shape of the mock `catalogos`
 * store so the hooks used by forms and filters never depend on mock internals.
 */
export type CatalogKey = keyof Catalogos;

/**
 * Minimal identity passed from the app layer into the catalogs repository so
 * `features/catalogs` never imports `features/auth` or `features/workspace`.
 */
export interface CatalogsActor {
	usuario_id: number;
	nombre_usuario: string;
	rol_efectivo: RolCodigo;
	is_read_only?: boolean;
}

export interface CatalogDefinition {
	key: CatalogKey;
	label: string;
	description: string;
	/** Human label for a single value, e.g. "tipo de fuente". */
	itemLabel: string;
}

export interface CatalogSummary extends CatalogDefinition {
	total: number;
	activos: number;
	inactivos: number;
}

export interface CatalogItemRecord extends CatalogoItem {
	catalogo: CatalogKey;
}

export interface CatalogItemFilters {
	search?: string;
	activo?: boolean | "all";
	ordering?: string;
	page?: number;
	page_size?: number;
}

export interface CreateCatalogItemPayload {
	codigo: string;
	nombre: string;
	descripcion?: string;
	orden?: number;
	activo?: boolean;
	metadata?: Record<string, unknown>;
}

export interface UpdateCatalogItemPayload {
	nombre: string;
	descripcion?: string;
	orden?: number;
	activo: boolean;
	metadata?: Record<string, unknown>;
}

export type CatalogAuditEntry = LogAuditoria;

export interface CatalogsRepository {
	listCatalogs(): Promise<CatalogSummary[]>;
	getCatalogItems(
		catalogo: CatalogKey,
		filters?: CatalogItemFilters
	): Promise<Paginated<CatalogItemRecord>>;
	getCatalogItem(catalogo: CatalogKey, codigo: string): Promise<CatalogItemRecord>;
	listCatalogAudit(catalogo: CatalogKey, limit?: number): Promise<CatalogAuditEntry[]>;
	createCatalogItem(
		actor: CatalogsActor,
		catalogo: CatalogKey,
		payload: CreateCatalogItemPayload
	): Promise<CatalogItemRecord>;
	updateCatalogItem(
		actor: CatalogsActor,
		catalogo: CatalogKey,
		codigo: string,
		payload: UpdateCatalogItemPayload
	): Promise<CatalogItemRecord>;
	toggleCatalogItemActive(
		actor: CatalogsActor,
		catalogo: CatalogKey,
		codigo: string,
		activo: boolean
	): Promise<CatalogItemRecord>;
}
