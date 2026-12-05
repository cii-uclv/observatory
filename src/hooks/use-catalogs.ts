"use client";

import { useMemo } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
	type CatalogItemFilters,
	type CatalogKey,
	type CatalogsActor,
	catalogsRepository,
	type CreateCatalogItemPayload,
	type UpdateCatalogItemPayload,
} from "@/lib/catalogs";

export const catalogsQueryKeys = {
	all: ["catalogs"] as const,
	summaries: () => ["catalogs", "summaries"] as const,
	items: (catalogo: CatalogKey, filters?: CatalogItemFilters) =>
		["catalogs", catalogo, "items", filters ?? {}] as const,
	item: (catalogo: CatalogKey, codigo: string) => ["catalogs", catalogo, "item", codigo] as const,
	audit: (catalogo: CatalogKey, limit: number) => ["catalogs", catalogo, "audit", limit] as const,
	options: (catalogo: CatalogKey) => ["catalogs", catalogo, "options"] as const,
};

export function useCatalogSummaries() {
	return useQuery({
		queryKey: catalogsQueryKeys.summaries(),
		queryFn: () => catalogsRepository.listCatalogs(),
	});
}

export function useCatalogItems(catalogo: CatalogKey, filters?: CatalogItemFilters) {
	return useQuery({
		queryKey: catalogsQueryKeys.items(catalogo, filters),
		queryFn: () => catalogsRepository.getCatalogItems(catalogo, filters),
	});
}

export function useCatalogItem(catalogo: CatalogKey, codigo: string, enabled = true) {
	return useQuery({
		queryKey: catalogsQueryKeys.item(catalogo, codigo),
		queryFn: () => catalogsRepository.getCatalogItem(catalogo, codigo),
		enabled: enabled && Boolean(codigo),
	});
}

export function useCatalogAudit(catalogo: CatalogKey, limit = 8) {
	return useQuery({
		queryKey: catalogsQueryKeys.audit(catalogo, limit),
		queryFn: () => catalogsRepository.listCatalogAudit(catalogo, limit),
	});
}

export interface CatalogOption {
	value: string;
	label: string;
	orden: number;
	metadata?: Record<string, unknown>;
}

/**
 * Active, ordered values of a catalog for populating `<select>` controls in
 * forms and filters. Shared by every module (S06 onward) without reaching into
 * the mock store.
 */
export function useCatalogOptions(catalogo: CatalogKey) {
	const query = useQuery({
		queryKey: catalogsQueryKeys.options(catalogo),
		queryFn: () =>
			catalogsRepository.getCatalogItems(catalogo, {
				activo: true,
				ordering: "orden,codigo",
				page: 1,
				page_size: 100,
			}),
	});

	return useMemo(() => {
		const options: CatalogOption[] = (query.data?.results ?? []).map((item) => ({
			value: item.codigo,
			label: item.nombre,
			orden: item.orden ?? 0,
			metadata: item.metadata,
		}));
		const labelByCode = new Map(options.map((option) => [option.value, option.label]));

		return {
			...query,
			options,
			labelByCode,
			labelFor: (codigo: string) => labelByCode.get(codigo) ?? codigo,
		};
	}, [query]);
}

export function useCreateCatalogItem(actor: CatalogsActor | null, catalogo: CatalogKey) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreateCatalogItemPayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return catalogsRepository.createCatalogItem(actor, catalogo, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: catalogsQueryKeys.all });
		},
	});
}

export function useUpdateCatalogItem(
	actor: CatalogsActor | null,
	catalogo: CatalogKey,
	codigo: string
) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: UpdateCatalogItemPayload) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return catalogsRepository.updateCatalogItem(actor, catalogo, codigo, payload);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: catalogsQueryKeys.all });
		},
	});
}

export function useToggleCatalogItemActive(actor: CatalogsActor | null, catalogo: CatalogKey) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ codigo, activo }: { codigo: string; activo: boolean }) => {
			if (!actor) {
				throw new Error("Actor no disponible.");
			}
			return catalogsRepository.toggleCatalogItemActive(actor, catalogo, codigo, activo);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: catalogsQueryKeys.all });
		},
	});
}
