import {
	assignRoleSchema,
	createPermissionSchema,
	createRoleSchema,
	revokeRoleSchema,
	updateRoleSchema,
} from "../schemas/roles-admin";

describe("roles-admin Zod schemas", () => {
	describe("createRoleSchema", () => {
		it("accepts a valid role payload and normalizes code to uppercase", () => {
			const parsed = createRoleSchema.parse({
				codigo: "aud-i",
				nombre: "Auditor Interno",
				descripcion: "Revisa procesos internos y trazabilidad del observatorio.",
				orden: "12",
				es_asignable: true,
			});

			expect(parsed.codigo).toBe("AUD-I");
			expect(parsed.orden).toBe(12);
			expect(parsed.es_asignable).toBe(true);
		});

		it("rejects historical ANA-T code (RN-05)", () => {
			const result = createRoleSchema.safeParse({
				codigo: "ANA-T",
				nombre: "Analista Temático",
				descripcion: "Rol histórico inactivo que no debe crearse.",
				orden: 10,
				es_asignable: false,
			});

			expect(result.success).toBe(false);
		});

		it("rejects invalid role code format and short descriptions", () => {
			const result = createRoleSchema.safeParse({
				codigo: "rol con espacios",
				nombre: "Ab",
				descripcion: "Corta",
				orden: 0,
				es_asignable: true,
			});

			expect(result.success).toBe(false);
		});
	});

	describe("updateRoleSchema", () => {
		it("validates editable fields and integer order", () => {
			const parsed = updateRoleSchema.parse({
				nombre: "Gestor de Información",
				descripcion: "Valida fuentes técnicas y semánticas del catálogo.",
				orden: 4,
				es_asignable: true,
				activo: true,
			});

			expect(parsed.orden).toBe(4);
			expect(parsed.activo).toBe(true);
		});
	});

	describe("createPermissionSchema (RNF-05)", () => {
		it("accepts atomic recurso:accion codes and normalizes lowercase", () => {
			const parsed = createPermissionSchema.parse({
				codigo: "Fuentes:Exportar",
				nombre: "Exportar fuentes",
				descripcion: "Permite descargar el catálogo de fuentes.",
				modulo: "M06",
			});

			expect(parsed.codigo).toBe("fuentes:exportar");
		});

		it("rejects dot-separated or malformed permission codes", () => {
			expect(
				createPermissionSchema.safeParse({
					codigo: "fuentes.exportar",
					nombre: "Exportar fuentes",
					descripcion: "Descripción válida.",
					modulo: "M06",
				}).success
			).toBe(false);

			expect(
				createPermissionSchema.safeParse({
					codigo: "solo_recurso",
					nombre: "Sin acción",
					descripcion: "Descripción válida.",
					modulo: "M02",
				}).success
			).toBe(false);
		});
	});

	describe("assignRoleSchema (RN-02 / RN-08)", () => {
		it("accepts a regular assignment with optional expiration date", () => {
			const parsed = assignRoleSchema.parse({
				usuario_id: 4,
				rol_codigo: "GES-I",
				fecha_vencimiento: "2027-06-30",
				motivo_asignacion: "Asignación operativa del trimestre.",
				es_suplencia: false,
			});

			expect(parsed.usuario_id).toBe(4);
			expect(parsed.fecha_vencimiento).toBe("2027-06-30");
			expect(parsed.es_suplencia).toBe(false);
		});

		it("requires rol_suplido_codigo when es_suplencia is true (RN-08)", () => {
			const invalid = assignRoleSchema.safeParse({
				usuario_id: 3,
				rol_codigo: "GES-I",
				motivo_asignacion: "Suplencia por ausencia temporal.",
				es_suplencia: true,
				rol_suplido_codigo: "",
			});
			expect(invalid.success).toBe(false);

			const valid = assignRoleSchema.safeParse({
				usuario_id: 3,
				rol_codigo: "GES-I",
				motivo_asignacion: "Suplencia por ausencia temporal.",
				es_suplencia: true,
				rol_suplido_codigo: "GES-I",
			});
			expect(valid.success).toBe(true);
		});

		it("rejects invalid expiration date format", () => {
			const result = assignRoleSchema.safeParse({
				usuario_id: 3,
				rol_codigo: "GES-I",
				fecha_vencimiento: "30/06/2027",
				motivo_asignacion: "Asignación con fecha mal formateada.",
			});

			expect(result.success).toBe(false);
		});
	});

	describe("revokeRoleSchema (RN-03)", () => {
		it("requires a justification of at least 5 characters", () => {
			expect(revokeRoleSchema.safeParse({ motivo_revocacion: "ok" }).success).toBe(false);
			expect(
				revokeRoleSchema.safeParse({
					motivo_revocacion: "Cambio de funciones dentro del equipo.",
				}).success
			).toBe(true);
		});
	});
});
