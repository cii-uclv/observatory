import {
	getAllNavigationItems,
	getBreadcrumbLabel,
	getNavigationForRole,
	WORKSPACE_NAV_GROUPS,
} from "../const/navigation";
import {
	normalizeWorkspaceRole,
	normalizeWorkspaceRoles,
	WORKSPACE_ROLE_CODES,
} from "../const/roles";
import type { WorkspaceRole } from "../types";

function itemIdsFor(role: WorkspaceRole): string[] {
	return getNavigationForRole(role).flatMap((group) => group.items.map((item) => item.id));
}

describe("workspace roles and navigation", () => {
	it("maps legacy backend role aliases and excludes historical roles", () => {
		expect(normalizeWorkspaceRole("DIR-01")).toBe("DIR-E");
		expect(normalizeWorkspaceRole("COM-01")).toBe("COM-C");
		expect(normalizeWorkspaceRole("ADMIN")).toBe("ADM-S");
		expect(normalizeWorkspaceRole("ANA-T")).toBeNull();
		expect(normalizeWorkspaceRole("SIS-O")).toBeNull();
		expect(normalizeWorkspaceRole("UNKNOWN")).toBeNull();

		expect(normalizeWorkspaceRoles(["DIR-01", "DIR-E", "ANA-T", "INV-E"])).toEqual([
			"DIR-E",
			"INV-E",
		]);
	});

	it("shows Inicio for every role", () => {
		for (const role of WORKSPACE_ROLE_CODES) {
			expect(itemIdsFor(role)).toContain("inicio");
		}
	});

	it("restricts Administración to ADM-S", () => {
		expect(itemIdsFor("ADM-S")).toEqual(["inicio", "administracion"]);
		expect(itemIdsFor("USR-P")).toEqual(["inicio"]);
		expect(itemIdsFor("INV-E")).toEqual(["inicio"]);
	});

	it("hides empty groups", () => {
		for (const role of WORKSPACE_ROLE_CODES) {
			const groups = getNavigationForRole(role);
			expect(groups.every((group) => group.items.length > 0)).toBe(true);
		}
	});

	it("lists every configured navigation item once", () => {
		const totalItems = WORKSPACE_NAV_GROUPS.flatMap((group) => group.items).length;
		expect(getAllNavigationItems()).toHaveLength(totalItems);
	});

	it("resolves breadcrumb labels for workspace paths", () => {
		expect(getBreadcrumbLabel("/panel")).toBe("Inicio");
		expect(getBreadcrumbLabel("/panel/administracion")).toBe("Administración");
		expect(getBreadcrumbLabel("/panel/administracion/usuarios")).toBe("Usuarios");
		expect(getBreadcrumbLabel("/panel/administracion/roles?tab=1")).toBe("Roles");
		expect(getBreadcrumbLabel("/ruta-desconocida")).toBe("Panel");
	});
});
