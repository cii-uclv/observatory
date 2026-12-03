import { CAPABILITY_MATRIX } from "../const/capability-matrix";
import { getRolesByCategory, ROLE_CATEGORIES, SYSTEM_ROLES } from "../const/system-roles";

const EXPECTED_CODES = [
	"ADM-S",
	"ANA-S",
	"COM-01",
	"DIR-01",
	"ESP-T",
	"GES-I",
	"INV-E",
	"USR-P",
].sort();

describe("system roles", () => {
	it("contains the eight active roles", () => {
		expect(SYSTEM_ROLES.map((role) => role.code).sort()).toEqual(EXPECTED_CODES);
	});

	it("assigns every role to a declared category", () => {
		const categoryIds = ROLE_CATEGORIES.map((category) => category.id);

		for (const role of SYSTEM_ROLES) {
			expect(categoryIds).toContain(role.category);
		}
	});

	it("groups every role into a category", () => {
		const groupedRoles = ROLE_CATEGORIES.flatMap((category) => getRolesByCategory(category.id));

		expect(groupedRoles).toHaveLength(SYSTEM_ROLES.length);
	});

	it("keeps the external investigator requestable and featured", () => {
		const externalInvestigator = SYSTEM_ROLES.find((role) => role.code === "INV-E");

		expect(externalInvestigator).toBeDefined();
		expect(externalInvestigator?.requestable).toBe(true);
		expect(externalInvestigator?.featured).toBe(true);
	});
});

describe("capability matrix", () => {
	it("covers every role in every capability", () => {
		for (const row of CAPABILITY_MATRIX) {
			expect(Object.keys(row.levels).sort()).toEqual(EXPECTED_CODES);
		}
	});

	it("uses only supported capability levels", () => {
		const validLevels = new Set(["full", "partial", "none"]);

		for (const row of CAPABILITY_MATRIX) {
			for (const level of Object.values(row.levels)) {
				expect(validLevels.has(level)).toBe(true);
			}
		}
	});
});
