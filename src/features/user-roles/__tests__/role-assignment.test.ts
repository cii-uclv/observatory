import {
	buildRoleAssignmentPayload,
	createEmptyProfile,
	type RoleAssignmentValues,
	validateRoleAssignment,
} from "../lib/role-assignment";

const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

function draft(overrides: Partial<RoleAssignmentValues> = {}): RoleAssignmentValues {
	return {
		selectedRoles: ["ADM-S"],
		profiles: { "ADM-S": createEmptyProfile("ADM-S") },
		expiresAt: "",
		assignmentReason: "Asignación inicial al crear usuario",
		...overrides,
	};
}

describe("role assignment helpers", () => {
	it("allows an optional empty assignment for user creation", () => {
		const values = draft({ selectedRoles: [], profiles: {}, assignmentReason: "" });

		expect(validateRoleAssignment(values, { requireRoles: false })).toBeNull();
		expect(buildRoleAssignmentPayload(values, 12, { requireRoles: false })).toEqual({
			payload: null,
			error: null,
		});
	});

	it("requires at least one role for standalone assignments", () => {
		const values = draft({ selectedRoles: [], profiles: {} });

		expect(validateRoleAssignment(values)).toBe("Seleccione al menos un rol.");
		expect(buildRoleAssignmentPayload(values, 12)).toEqual({
			payload: null,
			error: "Seleccione al menos un rol.",
		});
	});

	it("builds a payload with multiple roles, trimmed reason and future expiry", () => {
		const values = draft({
			selectedRoles: ["DIR-E", "GES-I"],
			profiles: {
				"DIR-E": { level: "Nacional" },
				"GES-I": {
					managed_taxonomies: '["UNESCO","OECD"]',
					assigned_sources: '["Scopus"]',
					normalization_level: "Avanzado",
				},
			},
			expiresAt: future,
			assignmentReason: "  Asignación inicial de prueba  ",
		});

		const result = buildRoleAssignmentPayload(values, 12, { requireRoles: false });

		expect(result.error).toBeNull();
		expect(result.payload).toEqual({
			user_id: 12,
			role_profiles: {
				"DIR-E": { level: "Nacional" },
				"GES-I": {
					managed_taxonomies: ["UNESCO", "OECD"],
					assigned_sources: ["Scopus"],
					normalization_level: "Avanzado",
				},
			},
			expires_at: future,
			assignment_reason: "Asignación inicial de prueba",
		});
	});

	it("rejects short reasons, invalid or past expiries and invalid GES-I JSON", () => {
		expect(validateRoleAssignment(draft({ assignmentReason: "corta" }))).toBe(
			"La razón de asignación debe tener al menos 10 caracteres."
		);
		expect(validateRoleAssignment(draft({ expiresAt: "not-a-date" }))).toBe(
			"La fecha de expiración no es válida."
		);
		expect(validateRoleAssignment(draft({ expiresAt: "2000-01-01T10:00:00" }))).toBe(
			"La fecha de expiración debe ser futura."
		);
		expect(
			validateRoleAssignment(
				draft({
					selectedRoles: ["GES-I"],
					profiles: {
						"GES-I": {
							managed_taxonomies: "[invalid",
							assigned_sources: "[]",
							normalization_level: "Avanzado",
						},
					},
				})
			)
		).toBe("Las taxonomías y fuentes de GES-I deben ser JSON válido.");
	});

	it("rejects an invalid user id", () => {
		expect(buildRoleAssignmentPayload(draft(), 0)).toEqual({
			payload: null,
			error: "Debe seleccionar un usuario válido.",
		});
	});
});
