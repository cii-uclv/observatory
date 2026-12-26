import { getSystemRoleForWorkspaceRole } from "../const/role-dashboard";
import { WORKSPACE_ROLE_CODES } from "../const/roles";

describe("role dashboard", () => {
	it("resolves role details for every workspace role", () => {
		for (const role of WORKSPACE_ROLE_CODES) {
			const details = getSystemRoleForWorkspaceRole(role);
			expect(details).toBeDefined();
			expect(details?.capabilities.length).toBeGreaterThan(0);
			expect(details?.boundaries.length).toBeGreaterThan(0);
		}
	});

	it("maps legacy role aliases to the matching workspace role", () => {
		expect(getSystemRoleForWorkspaceRole("DIR-E")?.code).toBe("DIR-01");
		expect(getSystemRoleForWorkspaceRole("COM-C")?.code).toBe("COM-01");
	});
});
