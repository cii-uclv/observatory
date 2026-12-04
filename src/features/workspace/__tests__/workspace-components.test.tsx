import { renderToStaticMarkup } from "react-dom/server";

import { createSeedDatabase } from "@/lib/mock";

import {
	ErrorState,
	ForbiddenState,
	NotFoundState,
	UnauthorizedState,
} from "../components/ErrorState";
import { RoleDashboard } from "../components/RoleDashboard";
import type { MockDashboard } from "../hooks/useMockDashboard";
import { summarizeDatabase } from "../lib/summary";

function buildFixtureDashboard(role: Parameters<typeof summarizeDatabase>[1]): MockDashboard {
	const db = createSeedDatabase();
	return {
		summary: summarizeDatabase(db, role),
		pending: [
			{
				id: "SOL-0001",
				title: "Vigilancia de patentes en biotecnología",
				status: "Registrada",
				href: "/panel/solicitudes",
			},
		],
		activity: [
			{
				id: "AUD-0001",
				text: "creó fuente FUE-0001",
				actor: "GES-I",
				date: "2026-01-15T09:00:00.000Z",
			},
		],
	};
}

describe("RoleDashboard (UI-APP-01)", () => {
	it("adapts KPIs, pending section and quick actions to the active role", () => {
		const invHtml = renderToStaticMarkup(
			<RoleDashboard role="INV-E" dashboard={buildFixtureDashboard("INV-E")} userName="Iván" />
		);

		expect(invHtml).toContain("Hola, Iván");
		expect(invHtml).toContain("Acciones pendientes");
		expect(invHtml).toContain("Nueva solicitud");
		expect(invHtml).toContain("Vigilancia de patentes en biotecnología");
		expect(invHtml).not.toContain("Estado del sistema");

		const gesHtml = renderToStaticMarkup(
			<RoleDashboard role="GES-I" dashboard={buildFixtureDashboard("GES-I")} userName="Gema" />
		);

		expect(gesHtml).toContain("Cola de validación");
		expect(gesHtml).toContain("Bandeja de validación");
		expect(gesHtml).toContain("Catálogo de fuentes");
	});

	it("renders the system status widget only for ADM-S", () => {
		const adminHtml = renderToStaticMarkup(
			<RoleDashboard role="ADM-S" dashboard={buildFixtureDashboard("ADM-S")} userName="Ada" />
		);

		expect(adminHtml).toContain("Estado del sistema");
		expect(adminHtml).toContain("Colas globales");
		expect(adminHtml).toContain("Usuarios activos");
	});

	it("renders loading placeholders when dashboard is null and empty state when pending is empty", () => {
		const loadingHtml = renderToStaticMarkup(<RoleDashboard role="USR-P" dashboard={null} />);
		expect(loadingHtml).toContain('aria-busy="true"');

		const emptyDashboard: MockDashboard = {
			summary: summarizeDatabase(createSeedDatabase(), "USR-P"),
			pending: [],
			activity: [],
		};
		const emptyHtml = renderToStaticMarkup(
			<RoleDashboard role="USR-P" dashboard={emptyDashboard} />
		);

		expect(emptyHtml).toContain("Sin pendientes");
		expect(emptyHtml).toContain("Sin actividad");
	});
});

describe("ErrorState (UI-APP-09)", () => {
	it("renders accessible alert with detail, code and retry button when retryable", () => {
		const html = renderToStaticMarkup(
			<ErrorState
				status={500}
				detail="Servicio temporalmente no disponible."
				code="ERR_UPSTREAM"
				onRetry={() => undefined}
			/>
		);

		expect(html).toContain('role="alert"');
		expect(html).toContain("Error del servidor");
		expect(html).toContain("Servicio temporalmente no disponible.");
		expect(html).toContain("ERR_UPSTREAM");
		expect(html).toContain("Reintentar");
		expect(html).toContain('href="/panel"');
	});

	it("never renders a retry button for 403 Forbidden", () => {
		const html = renderToStaticMarkup(
			<ErrorState status={403} detail="Acceso restringido." onRetry={() => undefined} />
		);

		expect(html).toContain("Sin permisos");
		expect(html).toContain("Acceso restringido.");
		expect(html).not.toContain("Reintentar");
	});

	it("renders specialized wrappers for 401, 403 and 404", () => {
		const unauthorizedHtml = renderToStaticMarkup(<UnauthorizedState />);
		expect(unauthorizedHtml).toContain("Sesión requerida");
		expect(unauthorizedHtml).toContain('href="/login"');

		const forbiddenHtml = renderToStaticMarkup(<ForbiddenState />);
		expect(forbiddenHtml).toContain("Sin permisos");
		expect(forbiddenHtml).toContain('href="/panel"');

		const notFoundHtml = renderToStaticMarkup(<NotFoundState />);
		expect(notFoundHtml).toContain("Recurso no encontrado");
	});
});
