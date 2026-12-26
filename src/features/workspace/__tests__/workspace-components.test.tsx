import { renderToStaticMarkup } from "react-dom/server";

import { ErrorState } from "../components/ErrorState";
import { RoleBadge } from "../components/RoleBadge";
import { EmptyState, ForbiddenState, NotFoundState, UnauthorizedState } from "../index";

describe("workspace shared components", () => {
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
		expect(renderToStaticMarkup(<UnauthorizedState />)).toContain('href="/login"');
		expect(renderToStaticMarkup(<ForbiddenState />)).toContain("Sin permisos");
		expect(renderToStaticMarkup(<NotFoundState />)).toContain("Recurso no encontrado");
	});

	it("renders an empty state message", () => {
		const html = renderToStaticMarkup(
			<EmptyState title="Sin resultados" description="No hay elementos para mostrar." />
		);

		expect(html).toContain("Sin resultados");
		expect(html).toContain("No hay elementos para mostrar.");
	});

	it("renders the role label and code", () => {
		const html = renderToStaticMarkup(<RoleBadge role="ADM-S" />);
		expect(html).toContain("Administrador del Sistema");
		expect(html).toContain("ADM-S");
	});
});
