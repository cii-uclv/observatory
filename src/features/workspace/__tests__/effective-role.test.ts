import { resolveInitialRole } from "../lib/effective-role";

describe("effective role resolution", () => {
	it("prefers the primary role when it is present in the real roles", () => {
		expect(
			resolveInitialRole({
				realRoles: ["USR-P", "DIR-01"],
				primaryRole: "DIR-E",
			})
		).toBe("DIR-E");
	});

	it("uses the first internal role when the primary role is unavailable", () => {
		expect(
			resolveInitialRole({
				realRoles: ["USR-P", "INV-E", "ESP-T"],
				primaryRole: null,
			})
		).toBe("INV-E");
	});

	it("falls back to the public role when there are no recognized roles", () => {
		expect(
			resolveInitialRole({
				realRoles: ["ANA-T", "UNKNOWN"],
				primaryRole: null,
			})
		).toBe("USR-P");

		expect(resolveInitialRole({ realRoles: [] })).toBe("USR-P");
	});
});
