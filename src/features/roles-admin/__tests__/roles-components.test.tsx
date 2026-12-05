import { renderToStaticMarkup } from "react-dom/server";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { PermissionMatrix } from "../components/PermissionMatrix";
import { PermissionsCatalogView } from "../components/PermissionsCatalogView";
import { RoleAssignmentsPanel } from "../components/RoleAssignmentsPanel";
import { RoleDataTab } from "../components/RoleDataTab";
import { RolesCatalogView } from "../components/RolesCatalogView";
import { rolesAdminQueryKeys } from "../hooks/useRolesAdmin";
import type { PermissionListItem, RoleDetail, RoleListItem, RolesAdminActor } from "../types";

const ADMIN_ACTOR: RolesAdminActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "ADM-S",
	is_read_only: false,
};

const SISO_ACTOR: RolesAdminActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "SIS-O",
	is_read_only: true,
};

const FIXTURE_ROLES: RoleListItem[] = [
	{
		codigo: "ADM-S",
		nombre: "Administrador del Sistema",
		descripcion: "Administra la plataforma y la configuración general.",
		es_sistema: false,
		es_asignable: true,
		orden: 1,
		activo: true,
		creado_en: "2026-01-01T09:00:00.000Z",
		actualizado_en: "2026-01-10T09:00:00.000Z",
		usuarios_activos: 1,
		total_permisos: 30,
	},
	{
		codigo: "USR-P",
		nombre: "Usuario Público",
		descripcion: "Consulta la información abierta del Observatorio.",
		es_sistema: true,
		es_asignable: false,
		orden: 8,
		activo: true,
		creado_en: "2026-01-01T09:00:00.000Z",
		actualizado_en: "2026-01-10T09:00:00.000Z",
		usuarios_activos: 0,
		total_permisos: 1,
	},
];

const FIXTURE_PERMISSIONS: PermissionListItem[] = [
	{
		codigo: "fuentes:gestionar",
		recurso: "fuentes",
		accion: "gestionar",
		nombre: "Gestionar fuentes",
		descripcion: "Crear, editar y mantener fuentes catalogadas.",
		modulo: "M06",
		roles: ["ADM-S", "GES-I"],
	},
	{
		codigo: "roles:gestionar",
		recurso: "roles",
		accion: "gestionar",
		nombre: "Gestionar roles",
		descripcion: "Administrar catálogo de roles y asignaciones.",
		modulo: "M02",
		roles: ["ADM-S"],
	},
];

const FIXTURE_ROLE_DETAIL: RoleDetail = {
	...FIXTURE_ROLES[0],
	codigo: "GES-I",
	nombre: "Gestor de Información",
	descripcion: "Valida fuentes y normaliza metadatos.",
	orden: 4,
	usuarios_activos: 1,
	total_permisos: 1,
	permisos_codigos: ["fuentes:gestionar"],
	asignaciones: [
		{
			usuario_rol_id: "UROL-0004",
			usuario_id: 4,
			rol_codigo: "GES-I",
			activo: true,
			fecha_asignacion: "2026-01-01T09:00:00.000Z",
			fecha_vencimiento: null,
			fecha_revocacion: null,
			motivo_asignacion: "Asignación inicial de semilla.",
			motivo_revocacion: null,
			asignado_por_id: 1,
			revocado_por_id: null,
			es_suplencia: false,
			rol_suplido_codigo: null,
			origen: "seed",
			usuario_nombre: "Gema Gestora",
			nombre_usuario: "demo.gestion",
			correo_electronico: "demo.gestion@observatorio.test",
			asignado_por_nombre: "Ada Administradora",
			revocado_por_nombre: null,
		},
		{
			usuario_rol_id: "UROL-0010",
			usuario_id: 3,
			rol_codigo: "GES-I",
			activo: false,
			fecha_asignacion: "2025-11-16T09:00:00.000Z",
			fecha_vencimiento: "2025-12-16T09:00:00.000Z",
			fecha_revocacion: "2025-12-16T09:00:00.000Z",
			motivo_asignacion: "Suplencia temporal de validación técnica.",
			motivo_revocacion: "Finalización del periodo de suplencia.",
			asignado_por_id: 1,
			revocado_por_id: 1,
			es_suplencia: true,
			rol_suplido_codigo: "GES-I",
			origen: "seed",
			usuario_nombre: "Ana Analista",
			nombre_usuario: "demo.analisis",
			correo_electronico: "demo.analisis@observatorio.test",
			asignado_por_nombre: "Ada Administradora",
			revocado_por_nombre: "Ada Administradora",
		},
	],
};

function createTestClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
				staleTime: Infinity,
			},
		},
	});
}

describe("UI-ADM-03 RolesCatalogView (SSR)", () => {
	it("renders roles table, badges, counters and create button for ADM-S", () => {
		const client = createTestClient();
		client.setQueryData(
			rolesAdminQueryKeys.roles({
				search: undefined,
				activo: "all",
				es_asignable: "all",
				page: 1,
				page_size: 10,
			}),
			{
				count: FIXTURE_ROLES.length,
				next: null,
				previous: null,
				results: FIXTURE_ROLES,
			}
		);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RolesCatalogView actor={ADMIN_ACTOR} isReadOnly={false} canManage={true} />
			</QueryClientProvider>
		);

		expect(html).toContain("Catálogo de roles");
		expect(html).toContain("Nuevo rol");
		expect(html).toContain("ADM-S");
		expect(html).toContain("USR-P");
		expect(html).toContain("No asignable");
		expect(html).toContain('href="/panel/administracion/roles/ADM-S"');
	});

	it("renders read-only notice and hides create/edit buttons for SIS-O", () => {
		const client = createTestClient();
		client.setQueryData(
			rolesAdminQueryKeys.roles({
				search: undefined,
				activo: "all",
				es_asignable: "all",
				page: 1,
				page_size: 10,
			}),
			{
				count: FIXTURE_ROLES.length,
				next: null,
				previous: null,
				results: FIXTURE_ROLES,
			}
		);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RolesCatalogView actor={SISO_ACTOR} isReadOnly={true} canManage={false} />
			</QueryClientProvider>
		);

		expect(html).toContain("Modo solo lectura");
		expect(html).not.toContain("Nuevo rol");
	});
});

describe("UI-ADM-05 PermissionsCatalogView (SSR)", () => {
	it("renders permissions grouped by resource with links to assigned roles", () => {
		const client = createTestClient();
		const paginated = {
			count: FIXTURE_PERMISSIONS.length,
			next: null,
			previous: null,
			results: FIXTURE_PERMISSIONS,
		};
		client.setQueryData(rolesAdminQueryKeys.permissions({ page: 1, page_size: 100 }), paginated);
		client.setQueryData(
			rolesAdminQueryKeys.permissions({
				search: undefined,
				recurso: undefined,
				accion: undefined,
				page: 1,
				page_size: 20,
			}),
			paginated
		);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<PermissionsCatalogView actor={ADMIN_ACTOR} isReadOnly={false} canManage={true} />
			</QueryClientProvider>
		);

		expect(html).toContain("Catálogo de permisos atómicos");
		expect(html).toContain("Nuevo permiso");
		expect(html).toContain("fuentes:gestionar");
		expect(html).toContain("roles:gestionar");
		expect(html).toContain('href="/panel/administracion/roles/GES-I?tab=permisos"');
	});
});

describe("UI-ADM-04 Role detail tabs (SSR)", () => {
	it("renders RoleDataTab with editable fields for ADM-S and hides save controls in read-only mode", () => {
		const client = createTestClient();

		const editableHtml = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RoleDataTab role={FIXTURE_ROLE_DETAIL} actor={ADMIN_ACTOR} canWrite={true} />
			</QueryClientProvider>
		);
		expect(editableHtml).toContain('name="nombre"');
		expect(editableHtml).toContain('name="descripcion"');
		expect(editableHtml).toContain("Guardar cambios");

		const readOnlyHtml = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RoleDataTab role={FIXTURE_ROLE_DETAIL} actor={SISO_ACTOR} canWrite={false} />
			</QueryClientProvider>
		);
		expect(readOnlyHtml).not.toContain("Guardar cambios");
	});

	it("renders PermissionMatrix grouped by resource and respects read-only mode", () => {
		const client = createTestClient();
		client.setQueryData(rolesAdminQueryKeys.permissions({ page: 1, page_size: 100 }), {
			count: FIXTURE_PERMISSIONS.length,
			next: null,
			previous: null,
			results: FIXTURE_PERMISSIONS,
		});

		const editableHtml = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<PermissionMatrix role={FIXTURE_ROLE_DETAIL} actor={ADMIN_ACTOR} canWrite={true} />
			</QueryClientProvider>
		);
		expect(editableHtml).toContain("fuentes:gestionar");
		expect(editableHtml).toContain("Guardar permisos");
		expect(editableHtml).toContain("1/1 seleccionados");

		const readOnlyHtml = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<PermissionMatrix role={FIXTURE_ROLE_DETAIL} actor={SISO_ACTOR} canWrite={false} />
			</QueryClientProvider>
		);
		expect(readOnlyHtml).not.toContain("Guardar permisos");
	});

	it("renders RoleAssignmentsPanel with active and historical assignments and hides actions in read-only mode", () => {
		const client = createTestClient();

		const editableHtml = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RoleAssignmentsPanel role={FIXTURE_ROLE_DETAIL} actor={ADMIN_ACTOR} canWrite={true} />
			</QueryClientProvider>
		);
		expect(editableHtml).toContain("Gema Gestora");
		expect(editableHtml).toContain("Ana Analista");
		expect(editableHtml).toContain("Suplencia");
		expect(editableHtml).toContain("Asignar usuario");
		expect(editableHtml).toContain("Revocar");

		const readOnlyHtml = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RoleAssignmentsPanel role={FIXTURE_ROLE_DETAIL} actor={SISO_ACTOR} canWrite={false} />
			</QueryClientProvider>
		);
		expect(readOnlyHtml).not.toContain("Asignar usuario");
		expect(readOnlyHtml).not.toContain("Revocar");
	});
});
