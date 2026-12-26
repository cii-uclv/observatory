import { WORKSPACE_ROLE_CODES } from "../const/roles";
import { getRequiredRoles, isRouteAllowed, normalizePathname } from "../lib/route-access";

describe("workspace route access", () => {
	it("normalizes query strings and trailing slashes", () => {
		expect(normalizePathname("/panel/administracion/?vista=roles")).toBe("/panel/administracion");
		expect(normalizePathname("/panel/")).toBe("/panel");
		expect(normalizePathname("/")).toBe("/");
	});

	it("allows the base panel route for every role", () => {
		for (const role of WORKSPACE_ROLE_CODES) {
			expect(isRouteAllowed("/panel", role)).toBe(true);
		}
	});

	it("restricts administration routes to ADM-S", () => {
		expect(isRouteAllowed("/panel/administracion", "ADM-S")).toBe(true);
		expect(isRouteAllowed("/panel/administracion/roles", "ADM-S")).toBe(true);
		expect(isRouteAllowed("/panel/administracion/usuarios", "ADM-S")).toBe(true);
		expect(isRouteAllowed("/panel/administracion/usuarios", "DIR-E")).toBe(false);
		expect(isRouteAllowed("/panel/administracion/usuarios", "USR-P")).toBe(false);
		expect(getRequiredRoles("/panel/administracion/roles")).toEqual(["ADM-S"]);
	});

	it("allows unknown panel routes", () => {
		expect(getRequiredRoles("/panel/otra-ruta")).toBeNull();
		expect(isRouteAllowed("/panel/otra-ruta", "USR-P")).toBe(true);
	});
});
