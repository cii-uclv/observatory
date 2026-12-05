import { mutateMockDb, resetMockDb } from "@/lib/mock";

import { getNavigationForRole } from "../const/navigation";
import { getPermissionsForRole } from "../hooks/useEffectivePermissions";
import { isRouteAllowed } from "../lib/route-access";
import type { WorkspaceRole } from "../types";

function navItemIds(role: WorkspaceRole): string[] {
	const permissions = getPermissionsForRole(role);
	return getNavigationForRole(role, permissions).flatMap((group) =>
		group.items.map((item) => item.id)
	);
}

describe("dynamic permissions integration with workspace navigation and guards", () => {
	beforeEach(() => {
		resetMockDb();
	});

	it("matches the canonical navigation matrix with default seeded permissions", () => {
		expect(navItemIds("GES-I")).toContain("fuentes");
		expect(navItemIds("ANA-S")).not.toContain("auditoria");
		expect(navItemIds("ADM-S")).toContain("administracion");
		expect(navItemIds("USR-P")).toEqual(["inicio", "notificaciones", "mi-cuenta"]);
	});

	it("hides navigation items and blocks routes when a permission is revoked from rol_permisos", () => {
		expect(navItemIds("GES-I")).toContain("fuentes");
		expect(isRouteAllowed("/panel/fuentes", "GES-I", getPermissionsForRole("GES-I"))).toBe(true);

		mutateMockDb((db) => {
			db.rol_permisos = db.rol_permisos.filter(
				(entry) => !(entry.rol === "GES-I" && entry.permiso === "fuentes:gestionar")
			);
		});

		const updatedPerms = getPermissionsForRole("GES-I");
		expect(navItemIds("GES-I")).not.toContain("fuentes");
		expect(isRouteAllowed("/panel/fuentes", "GES-I", updatedPerms)).toBe(false);
	});

	it("reveals navigation items and unlocks routes when a permission is granted in rol_permisos", () => {
		expect(navItemIds("ANA-S")).not.toContain("auditoria");
		expect(isRouteAllowed("/panel/auditoria", "ANA-S", getPermissionsForRole("ANA-S"))).toBe(false);

		mutateMockDb((db) => {
			db.rol_permisos.push({ rol: "ANA-S", permiso: "auditoria:consultar" });
		});

		const updatedPerms = getPermissionsForRole("ANA-S");
		expect(navItemIds("ANA-S")).toContain("auditoria");
		expect(isRouteAllowed("/panel/auditoria", "ANA-S", updatedPerms)).toBe(true);
	});

	it("removes domain sections when a role is deactivated while keeping SIS-O read-only visibility", () => {
		mutateMockDb((db) => {
			const rol = db.roles.find((item) => item.codigo === "COM-C");
			if (rol) {
				rol.activo = false;
			}
		});

		expect(navItemIds("COM-C")).toEqual(["inicio", "notificaciones", "mi-cuenta"]);
		expect(isRouteAllowed("/panel/boletines", "COM-C", getPermissionsForRole("COM-C"))).toBe(false);

		// SIS-O has empty rol_permisos but keeps global read-only navigation
		expect(getPermissionsForRole("SIS-O").size).toBe(0);
		expect(navItemIds("SIS-O")).toContain("administracion");
		expect(
			isRouteAllowed("/panel/administracion/roles", "SIS-O", getPermissionsForRole("SIS-O"))
		).toBe(true);
	});
});
