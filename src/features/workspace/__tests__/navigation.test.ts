import {
	getBreadcrumbLabel,
	getNavigationForRole,
	WORKSPACE_NAV_GROUPS,
} from "../const/navigation";
import {
	normalizeWorkspaceRole,
	normalizeWorkspaceRoles,
	SELECTABLE_DEMO_ROLES,
	WORKSPACE_ROLES,
} from "../const/roles";
import type { WorkspaceRole } from "../types";

function itemIdsFor(role: WorkspaceRole): string[] {
	return getNavigationForRole(role).flatMap((group) => group.items.map((item) => item.id));
}

describe("workspace roles and navigation matrix", () => {
	it("excludes historical ANA-T and maps legacy backend role aliases", () => {
		expect(WORKSPACE_ROLES.map((r) => r.code)).not.toContain("ANA-T");
		expect(SELECTABLE_DEMO_ROLES).not.toContain("ANA-T");

		expect(normalizeWorkspaceRole("DIR-01")).toBe("DIR-E");
		expect(normalizeWorkspaceRole("COM-01")).toBe("COM-C");
		expect(normalizeWorkspaceRole("ADMIN")).toBe("ADM-S");
		expect(normalizeWorkspaceRole("ANA-T")).toBeNull();
		expect(normalizeWorkspaceRole("UNKNOWN")).toBeNull();

		expect(normalizeWorkspaceRoles(["DIR-01", "DIR-E", "ANA-T", "INV-E"])).toEqual([
			"DIR-E",
			"INV-E",
		]);
	});

	it("shows Inicio, Notificaciones and Mi cuenta for every role and hides empty groups", () => {
		for (const role of SELECTABLE_DEMO_ROLES) {
			const groups = getNavigationForRole(role);
			const ids = groups.flatMap((group) => group.items.map((item) => item.id));

			expect(groups.every((group) => group.items.length > 0)).toBe(true);
			expect(ids).toEqual(expect.arrayContaining(["inicio", "notificaciones", "mi-cuenta"]));
		}
	});

	it("limits USR-P to Trabajo and Cuenta groups", () => {
		const groups = getNavigationForRole("USR-P");

		expect(groups.map((group) => group.id)).toEqual(["trabajo", "cuenta"]);
		expect(itemIdsFor("USR-P")).toEqual(["inicio", "notificaciones", "mi-cuenta"]);
	});

	it("grants ADM-S and SIS-O visibility of all navigation groups", () => {
		const totalItems = WORKSPACE_NAV_GROUPS.flatMap((group) => group.items).length;

		expect(itemIdsFor("ADM-S")).toHaveLength(totalItems);
		expect(itemIdsFor("SIS-O")).toHaveLength(totalItems);
	});

	it("composes domain sections accurately for operational roles", () => {
		expect(itemIdsFor("INV-E")).toEqual(
			expect.arrayContaining(["mis-solicitudes", "recurrencias", "informes"])
		);
		expect(itemIdsFor("INV-E")).not.toContain("validacion");
		expect(itemIdsFor("INV-E")).not.toContain("administracion");

		expect(itemIdsFor("GES-I")).toEqual(
			expect.arrayContaining([
				"validacion",
				"recurrencias",
				"fuentes",
				"cosechas",
				"metadatos",
				"calidad",
				"alertas",
			])
		);

		expect(itemIdsFor("ANA-S")).toEqual(
			expect.arrayContaining([
				"recurrencias",
				"metadatos",
				"calidad",
				"analisis",
				"dashboards",
				"alertas",
				"informes",
			])
		);

		expect(itemIdsFor("COM-C")).toEqual(expect.arrayContaining(["informes", "boletines"]));
		expect(itemIdsFor("COM-C")).not.toContain("analisis");

		expect(itemIdsFor("DIR-E")).toEqual(
			expect.arrayContaining([
				"conciliaciones",
				"solicitudes-rol",
				"metadatos",
				"informes",
				"prospectiva",
				"ranking",
				"auditoria",
			])
		);
		expect(itemIdsFor("DIR-E")).not.toContain("administracion");

		expect(itemIdsFor("ESP-T")).toEqual(
			expect.arrayContaining([
				"metadatos",
				"dashboards",
				"prospectiva",
				"grupos",
				"webinars",
				"tendencias",
			])
		);
	});

	it("resolves the most specific breadcrumb label for workspace paths", () => {
		expect(getBreadcrumbLabel("/panel")).toBe("Inicio");
		expect(getBreadcrumbLabel("/panel/solicitudes/SOL-0001")).toBe("Mis solicitudes");
		expect(getBreadcrumbLabel("/panel/metadatos/calidad")).toBe("Calidad del dato");
		expect(getBreadcrumbLabel("/panel/auditoria/AUD-0001")).toBe("Auditoría");
		expect(getBreadcrumbLabel("/ruta-desconocida")).toBe("Panel");
	});
});
