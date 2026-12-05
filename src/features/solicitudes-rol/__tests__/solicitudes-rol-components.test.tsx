import { renderToStaticMarkup } from "react-dom/server";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { HistorialSolicitudRol, SolicitudRol } from "@/lib/mock";

import { SolicitudesRolListView } from "../components/SolicitudesRolListView";
import { SolicitudRolDetailView } from "../components/SolicitudRolDetailView";
import { SolicitudRolForm } from "../components/SolicitudRolForm";
import { solicitudesRolQueryKeys } from "../hooks/useSolicitudesRol";
import type { SolicitudesRolResumen, SolicitudRolActor, SolicitudRolDetail } from "../types";

const PUBLIC_ACTOR: SolicitudRolActor = {
	usuario_id: 8,
	nombre_usuario: "demo.publico",
	correo_electronico: "demo.publico@observatorio.test",
	nombres: "Paula",
	apellidos: "Pública",
	rol_efectivo: "USR-P",
};

const DIRECTOR_ACTOR: SolicitudRolActor = {
	usuario_id: 2,
	nombre_usuario: "demo.direccion",
	correo_electronico: "demo.direccion@observatorio.test",
	nombres: "Diego",
	apellidos: "Dirección",
	rol_efectivo: "DIR-E",
};

const SISO_ACTOR: SolicitudRolActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	correo_electronico: "demo.admin@observatorio.test",
	nombres: "Ada",
	apellidos: "Administradora",
	rol_efectivo: "SIS-O",
	is_read_only: true,
};

const FIXTURE_REQUEST: SolicitudRol = {
	solicitud_rol_id: "SR-0002",
	usuario_id: 8,
	nombre_usuario: "demo.publico",
	correo_electronico: "demo.publico@observatorio.test",
	nombres: "Paula",
	apellidos: "Pública",
	rol_solicitante: "USR-P",
	institucion: "Universidad de La Habana",
	grado_academico: "Máster",
	area_interes: "Energía",
	motivacion: "Investigo transición energética y quiero proponer fuentes académicas.",
	estado: "PENDIENTE",
	fecha_solicitud: "2026-01-10T09:00:00.000Z",
	fecha_actualizacion: "2026-01-10T09:00:00.000Z",
	revisor_usuario_id: null,
	revisor_rol: null,
	revisor_nombre: null,
	fecha_revision: null,
	solicitud_aprobada_por: null,
	fecha_aprobacion: null,
	observaciones: null,
	origen: "seed",
};

const FIXTURE_HISTORY: HistorialSolicitudRol[] = [
	{
		historial_solicitud_rol_id: "HSR-0003",
		solicitud_rol_id: "SR-0002",
		estado_anterior: null,
		estado_nuevo: "PENDIENTE",
		actor_rol: "USR-P",
		actor_usuario_id: 8,
		motivo: "Solicitud de acreditación INV-E registrada.",
		fecha: "2026-01-10T09:00:00.000Z",
		origen: "seed",
	},
];

const FIXTURE_DETAIL: SolicitudRolDetail = { ...FIXTURE_REQUEST, historial: FIXTURE_HISTORY };

const FIXTURE_RESUMEN: SolicitudesRolResumen = {
	total: 1,
	pendientes: 1,
	en_proceso: 0,
	aprobadas: 0,
	rechazadas: 0,
};

function createTestClient(): QueryClient {
	return new QueryClient({
		defaultOptions: { queries: { retry: false, staleTime: Infinity } },
	});
}

function listFilters() {
	return {
		search: undefined,
		institucion: undefined,
		estado: "all" as const,
		page: 1,
		page_size: 10,
	};
}

describe("UI-APP-07 SolicitudRolForm (SSR)", () => {
	it("renders the pending request status and history instead of the form", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.mine(PUBLIC_ACTOR.usuario_id), FIXTURE_DETAIL);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudRolForm actor={PUBLIC_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain("Estado de tu solicitud INV-E");
		expect(html).toContain("Universidad de La Habana");
		expect(html).toContain("Historial");
		expect(html).toContain("Pendiente");
		expect(html).not.toContain("Formulario de solicitud");
	});

	it("renders the form when the requester has no request", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.mine(PUBLIC_ACTOR.usuario_id), null);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudRolForm actor={PUBLIC_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain("Formulario de solicitud");
		expect(html).toContain("Institución");
		expect(html).toContain("Enviar solicitud");
	});

	it("renders a read-only notice for SIS-O", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.mine(SISO_ACTOR.usuario_id), null);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudRolForm actor={SISO_ACTOR} isReadOnly={true} />
			</QueryClientProvider>
		);

		expect(html).toContain("Modo de solo lectura");
		expect(html).not.toContain("Formulario de solicitud");
	});
});

describe("UI-ROL-01 SolicitudesRolListView (SSR)", () => {
	it("renders counters, table rows and open links", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.list(listFilters()), {
			count: 1,
			next: null,
			previous: null,
			results: [FIXTURE_REQUEST],
		});
		client.setQueryData(solicitudesRolQueryKeys.resumen(), FIXTURE_RESUMEN);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudesRolListView actor={DIRECTOR_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain("Solicitudes de rol INV-E");
		expect(html).toContain("Pendientes");
		expect(html).toContain("Universidad de La Habana");
		expect(html).toContain("Tomar");
		expect(html).toContain('href="/panel/solicitudes-rol/SR-0002"');
	});

	it("renders read-only mode without review actions", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.list(listFilters()), {
			count: 1,
			next: null,
			previous: null,
			results: [FIXTURE_REQUEST],
		});
		client.setQueryData(solicitudesRolQueryKeys.resumen(), FIXTURE_RESUMEN);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudesRolListView actor={SISO_ACTOR} isReadOnly={true} />
			</QueryClientProvider>
		);

		expect(html).toContain("Solo lectura");
		expect(html).not.toContain("Tomar");
	});
});

describe("UI-ROL-02 SolicitudRolDetailView (SSR)", () => {
	it("renders requester data, decision controls and history for DIR-E", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.detail("SR-0002"), FIXTURE_DETAIL);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudRolDetailView actor={DIRECTOR_ACTOR} solicitudId="SR-0002" />
			</QueryClientProvider>
		);

		expect(html).toContain("Solicitud SR-0002");
		expect(html).toContain("Aprobar y asignar INV-E");
		expect(html).toContain("Rechazar solicitud");
		expect(html).toContain("Historial");
		expect(html).toContain("Universidad de La Habana");
	});

	it("hides decision controls in read-only mode", () => {
		const client = createTestClient();
		client.setQueryData(solicitudesRolQueryKeys.detail("SR-0002"), FIXTURE_DETAIL);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SolicitudRolDetailView actor={SISO_ACTOR} solicitudId="SR-0002" isReadOnly={true} />
			</QueryClientProvider>
		);

		expect(html).toContain("Modo de solo lectura");
		expect(html).not.toContain("Aprobar y asignar INV-E");
	});
});
