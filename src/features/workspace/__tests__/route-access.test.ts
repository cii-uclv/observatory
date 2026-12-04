import { SELECTABLE_DEMO_ROLES } from "../const/roles";
import { getRequiredRoles, isRouteAllowed, normalizePathname } from "../lib/route-access";

describe("workspace route access", () => {
	it("normalizes query strings and trailing slashes", () => {
		expect(normalizePathname("/panel/solicitudes/?vista=pendientes")).toBe("/panel/solicitudes");
		expect(normalizePathname("/panel/")).toBe("/panel");
		expect(normalizePathname("/")).toBe("/");
	});

	it("allows base workspace and account routes for every role", () => {
		for (const role of SELECTABLE_DEMO_ROLES) {
			expect(isRouteAllowed("/panel", role)).toBe(true);
			expect(isRouteAllowed("/panel/notificaciones", role)).toBe(true);
			expect(isRouteAllowed("/panel/mi-cuenta/perfil", role)).toBe(true);
		}
	});

	it("restricts administration routes to ADM-S and SIS-O", () => {
		expect(isRouteAllowed("/panel/administracion/usuarios", "ADM-S")).toBe(true);
		expect(isRouteAllowed("/panel/administracion/usuarios", "SIS-O")).toBe(true);
		expect(isRouteAllowed("/panel/administracion/usuarios", "DIR-E")).toBe(false);
		expect(isRouteAllowed("/panel/administracion/usuarios", "INV-E")).toBe(false);
		expect(isRouteAllowed("/panel/administracion/usuarios", "USR-P")).toBe(false);
	});

	it("prefers the longest matching prefix for nested routes", () => {
		// /panel/solicitudes-rol must not fall back to /panel/solicitudes
		expect(isRouteAllowed("/panel/solicitudes-rol/12", "DIR-E")).toBe(true);
		expect(isRouteAllowed("/panel/solicitudes-rol/12", "INV-E")).toBe(false);

		// /panel/metadatos/calidad is stricter than /panel/metadatos
		expect(isRouteAllowed("/panel/metadatos", "DIR-E")).toBe(true);
		expect(isRouteAllowed("/panel/metadatos/calidad", "DIR-E")).toBe(false);
		expect(isRouteAllowed("/panel/metadatos/calidad", "ESP-T")).toBe(false);
		expect(isRouteAllowed("/panel/metadatos/calidad", "GES-I")).toBe(true);
		expect(isRouteAllowed("/panel/metadatos/calidad", "ANA-S")).toBe(true);
	});

	it("enforces domain-specific access for validation and solicitudes", () => {
		expect(isRouteAllowed("/panel/validacion/SOL-0001", "GES-I")).toBe(true);
		expect(isRouteAllowed("/panel/validacion/SOL-0001", "INV-E")).toBe(false);

		expect(isRouteAllowed("/panel/solicitudes/SOL-0001", "INV-E")).toBe(true);
		expect(isRouteAllowed("/panel/solicitudes/SOL-0001", "GES-I")).toBe(false);
		expect(isRouteAllowed("/panel/solicitudes/SOL-0001", "USR-P")).toBe(false);
	});

	it("allows unknown /panel routes so placeholders can render", () => {
		expect(getRequiredRoles("/panel/en-construccion")).toBeNull();
		expect(isRouteAllowed("/panel/en-construccion", "USR-P")).toBe(true);
	});
});
