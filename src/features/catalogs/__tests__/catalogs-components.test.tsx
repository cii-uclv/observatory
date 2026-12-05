import { renderToStaticMarkup } from "react-dom/server";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { catalogsQueryKeys } from "@/hooks/use-catalogs";
import type { CatalogItemRecord, CatalogsActor, CatalogSummary } from "@/lib/catalogs";

import { CatalogAdminView } from "../components/CatalogAdminView";

const ADMIN_ACTOR: CatalogsActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "ADM-S",
	is_read_only: false,
};

const SISO_ACTOR: CatalogsActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "SIS-O",
	is_read_only: true,
};

const SUMMARIES: CatalogSummary[] = [
	{
		key: "tipos_fuente",
		label: "Tipos de fuente",
		description: "Clasificación de fuentes por contenido (8 tipos maestros).",
		itemLabel: "tipo de fuente",
		total: 2,
		activos: 1,
		inactivos: 1,
	},
	{
		key: "palabras_clave",
		label: "Palabras clave",
		description: "Vocabulario compartido para filtrar y suscribirse.",
		itemLabel: "palabra clave",
		total: 1,
		activos: 1,
		inactivos: 0,
	},
];

const ITEMS: CatalogItemRecord[] = [
	{
		catalogo: "tipos_fuente",
		codigo: "patentes",
		nombre: "Patentes",
		orden: 2,
		activo: true,
		descripcion: "Registros de propiedad industrial.",
		metadata: { permite_cosecha: true },
	},
	{
		catalogo: "tipos_fuente",
		codigo: "eventos",
		nombre: "Eventos históricos",
		orden: 8,
		activo: false,
	},
];

function createTestClient(): QueryClient {
	const client = new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
				staleTime: Infinity,
			},
		},
	});

	const filters = {
		search: undefined,
		activo: undefined,
		ordering: "orden,codigo",
		page: 1,
		page_size: 20,
	};

	client.setQueryData(catalogsQueryKeys.summaries(), SUMMARIES);
	client.setQueryData(catalogsQueryKeys.items("tipos_fuente", filters), {
		count: ITEMS.length,
		next: null,
		previous: null,
		results: ITEMS,
	});
	client.setQueryData(catalogsQueryKeys.audit("tipos_fuente", 8), []);

	return client;
}

describe("UI-ADM-06 CatalogAdminView (SSR)", () => {
	it("renders the catalog sidebar, values table and create action for ADM-S", () => {
		const html = renderToStaticMarkup(
			<QueryClientProvider client={createTestClient()}>
				<CatalogAdminView actor={ADMIN_ACTOR} isReadOnly={false} canManage={true} />
			</QueryClientProvider>
		);

		expect(html).toContain("Catálogos");
		expect(html).toContain("Tipos de fuente");
		expect(html).toContain("Palabras clave");
		expect(html).toContain("Nuevo valor");
		expect(html).toContain("patentes");
		expect(html).toContain("Registros de propiedad industrial.");
		expect(html).toContain("permite_cosecha: true");
		expect(html).toContain("Inactivo");
	});

	it("shows read-only notice and hides mutation controls for SIS-O", () => {
		const html = renderToStaticMarkup(
			<QueryClientProvider client={createTestClient()}>
				<CatalogAdminView actor={SISO_ACTOR} isReadOnly={true} canManage={false} />
			</QueryClientProvider>
		);

		expect(html).toContain("Modo solo lectura");
		expect(html).not.toContain("Nuevo valor");
		expect(html).not.toContain("Editar patentes");
	});
});
