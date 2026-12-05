import { isDataError } from "@/lib/data";
import { configureMockLatency, getMockDb, mockEvents, resetMockDb } from "@/lib/mock";

import { getRolePermissionCodes } from "../hooks/useRolePermissions";
import { rolesAdminRepository } from "../repository/roles-repository";
import type { RolesAdminActor } from "../types";

const ADMIN_ACTOR: RolesAdminActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "ADM-S",
	is_read_only: false,
};

const READ_ONLY_ACTOR: RolesAdminActor = {
	usuario_id: 1,
	nombre_usuario: "demo.admin",
	rol_efectivo: "SIS-O",
	is_read_only: true,
};

const NON_ADMIN_ACTOR: RolesAdminActor = {
	usuario_id: 7,
	nombre_usuario: "demo.investigador",
	rol_efectivo: "INV-E",
	is_read_only: false,
};

async function expectDataErrorStatus(promise: Promise<unknown>, status: number): Promise<void> {
	try {
		await promise;
		throw new Error(`Expected DataError with status ${status}, but promise resolved.`);
	} catch (error) {
		expect(isDataError(error)).toBe(true);
		if (isDataError(error)) {
			expect(error.status).toBe(status);
		}
	}
}

describe("MockRolesAdminRepository (M02)", () => {
	beforeEach(() => {
		configureMockLatency({ enabled: false });
		resetMockDb();
	});

	it("lists roles with search, status and assignability filters", async () => {
		const all = await rolesAdminRepository.listRoles(ADMIN_ACTOR, { page_size: 20 });
		expect(all.count).toBe(9);
		expect(all.results[0].codigo).toBe("ADM-S");

		const nonAssignable = await rolesAdminRepository.listRoles(ADMIN_ACTOR, {
			es_asignable: false,
		});
		expect(nonAssignable.results.map((item) => item.codigo)).toEqual(["USR-P", "SIS-O"]);

		const search = await rolesAdminRepository.listRoles(ADMIN_ACTOR, { search: "estrateg" });
		expect(search.results.some((item) => item.codigo === "DIR-E")).toBe(true);
	});

	it("creates a role, rejects duplicate codes (409) and logs audit", async () => {
		const auditListener = jest.fn();
		const unsubscribe = mockEvents.on("audit.logged", auditListener);

		const created = await rolesAdminRepository.createRole(ADMIN_ACTOR, {
			codigo: "AUD-I",
			nombre: "Auditor Interno",
			descripcion: "Supervisa controles y cumplimiento interno.",
			orden: 15,
			es_asignable: true,
		});

		expect(created.codigo).toBe("AUD-I");
		expect(auditListener).toHaveBeenCalledTimes(1);
		expect(
			getMockDb().logs_auditoria.some(
				(log) =>
					log.entidad_tipo === "rol" && log.entidad_id === "AUD-I" && log.operacion === "crear"
			)
		).toBe(true);

		await expectDataErrorStatus(
			rolesAdminRepository.createRole(ADMIN_ACTOR, {
				codigo: "AUD-I",
				nombre: "Auditor Duplicado",
				descripcion: "No debería permitirse código duplicado.",
				orden: 16,
				es_asignable: true,
			}),
			409
		);

		unsubscribe();
	});

	it("protects system roles and ADM-S from invalid updates or deactivation", async () => {
		await expectDataErrorStatus(
			rolesAdminRepository.updateRole(ADMIN_ACTOR, "USR-P", {
				nombre: "Usuario Público",
				descripcion: "Intento de hacerlo asignable.",
				orden: 8,
				es_asignable: true,
				activo: true,
			}),
			422
		);

		await expectDataErrorStatus(
			rolesAdminRepository.toggleRoleActive(ADMIN_ACTOR, "ADM-S", false),
			422
		);
	});

	it("updates role permissions matrix, logs audit and reflects deactivation", async () => {
		const updated = await rolesAdminRepository.updateRolePermissions(ADMIN_ACTOR, "COM-C", [
			"informes:consultar",
			"informes:publicar",
			"boletines:gestionar",
			"auditoria:consultar",
		]);

		expect(updated.permisos_codigos).toContain("auditoria:consultar");
		expect(getRolePermissionCodes("COM-C")).toContain("auditoria:consultar");
		expect(
			getMockDb().logs_auditoria.some(
				(log) => log.entidad_tipo === "rol_permiso" && log.entidad_id === "COM-C"
			)
		).toBe(true);

		await rolesAdminRepository.toggleRoleActive(ADMIN_ACTOR, "COM-C", false);
		expect(getRolePermissionCodes("COM-C")).toEqual([]);
	});

	it("creates atomic permissions (recurso:accion) and rejects duplicates (409)", async () => {
		const created = await rolesAdminRepository.createPermission(ADMIN_ACTOR, {
			codigo: "fuentes:exportar",
			nombre: "Exportar fuentes",
			descripcion: "Exporta el listado de fuentes en CSV.",
			modulo: "M06",
		});

		expect(created.recurso).toBe("fuentes");
		expect(created.accion).toBe("exportar");
		expect(
			getMockDb().logs_auditoria.some(
				(log) => log.entidad_tipo === "permiso" && log.entidad_id === "fuentes:exportar"
			)
		).toBe(true);

		await expectDataErrorStatus(
			rolesAdminRepository.createPermission(ADMIN_ACTOR, {
				codigo: "fuentes:exportar",
				nombre: "Duplicado",
				descripcion: "No debe duplicarse.",
				modulo: "M06",
			}),
			409
		);
	});

	it("enforces RN-02, RN-03, RN-04, RN-05 and RN-08 on role assignments and revocations", async () => {
		// RN-04/05: non-assignable roles cannot be assigned
		await expectDataErrorStatus(
			rolesAdminRepository.assignRole(ADMIN_ACTOR, {
				usuario_id: 7,
				rol_codigo: "USR-P",
				motivo_asignacion: "Intento de asignar rol no asignable.",
			}),
			422
		);

		await expectDataErrorStatus(
			rolesAdminRepository.assignRole(ADMIN_ACTOR, {
				usuario_id: 7,
				rol_codigo: "SIS-O",
				motivo_asignacion: "Intento de asignar rol del sistema.",
			}),
			422
		);

		// RN-02: duplicate active assignment for same user & role returns 409
		await expectDataErrorStatus(
			rolesAdminRepository.assignRole(ADMIN_ACTOR, {
				usuario_id: 4,
				rol_codigo: "GES-I",
				motivo_asignacion: "Usuario 4 ya tiene GES-I activo en la semilla.",
			}),
			409
		);

		// Valid assignment with suplencia (RN-08)
		const assigned = await rolesAdminRepository.assignRole(ADMIN_ACTOR, {
			usuario_id: 7,
			rol_codigo: "ANA-S",
			fecha_vencimiento: "2027-03-31",
			motivo_asignacion: "Suplencia de análisis temporal.",
			es_suplencia: true,
			rol_suplido_codigo: "ANA-S",
		});

		expect(assigned.activo).toBe(true);
		expect(assigned.es_suplencia).toBe(true);
		expect(assigned.rol_suplido_codigo).toBe("ANA-S");
		expect(getMockDb().usuarios.find((u) => u.usuario_id === 7)?.roles).toContain("ANA-S");

		const countBeforeRevoke = getMockDb().usuario_roles.length;

		// RN-03: revoke keeps history intact and removes active role from usuario.roles
		const revoked = await rolesAdminRepository.revokeRole(ADMIN_ACTOR, assigned.usuario_rol_id, {
			motivo_revocacion: "Retorno del titular de análisis.",
		});

		expect(revoked.activo).toBe(false);
		expect(revoked.fecha_revocacion).not.toBeNull();
		expect(revoked.motivo_revocacion).toBe("Retorno del titular de análisis.");
		expect(getMockDb().usuario_roles.length).toBe(countBeforeRevoke);
		expect(getMockDb().usuarios.find((u) => u.usuario_id === 7)?.roles).not.toContain("ANA-S");

		// Audit entries for both assign and revoke exist
		expect(
			getMockDb().logs_auditoria.some(
				(log) =>
					log.entidad_tipo === "usuario_rol" &&
					log.entidad_id === assigned.usuario_rol_id &&
					log.operacion === "asignar"
			)
		).toBe(true);
		expect(
			getMockDb().logs_auditoria.some(
				(log) =>
					log.entidad_tipo === "usuario_rol" &&
					log.entidad_id === assigned.usuario_rol_id &&
					log.operacion === "revocar"
			)
		).toBe(true);
	});

	it("blocks SIS-O mutations with 403 while allowing reads, and blocks non-admin roles completely", async () => {
		const readBySiso = await rolesAdminRepository.listRoles(READ_ONLY_ACTOR);
		expect(readBySiso.count).toBeGreaterThan(0);

		await expectDataErrorStatus(
			rolesAdminRepository.createRole(READ_ONLY_ACTOR, {
				codigo: "TMP-1",
				nombre: "Temporal",
				descripcion: "No permitido en solo lectura.",
				orden: 20,
				es_asignable: true,
			}),
			403
		);

		await expectDataErrorStatus(
			rolesAdminRepository.updateRolePermissions(READ_ONLY_ACTOR, "INV-E", []),
			403
		);

		await expectDataErrorStatus(rolesAdminRepository.listRoles(NON_ADMIN_ACTOR), 403);
		await expectDataErrorStatus(rolesAdminRepository.listPermissions(NON_ADMIN_ACTOR), 403);
	});
});
