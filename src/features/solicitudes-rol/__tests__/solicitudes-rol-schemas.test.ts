import { createSolicitudRolSchema, resolveSolicitudRolSchema } from "../schemas";

describe("solicitudes-rol Zod schemas", () => {
	describe("createSolicitudRolSchema", () => {
		const valid = {
			institucion: "Universidad de La Habana",
			grado_academico: "Máster",
			area_interes: "Energía",
			motivacion: "Investigo transición energética y quiero proponer fuentes académicas.",
			truthfulness: true,
		};

		it("accepts a complete truthful request and trims strings", () => {
			const parsed = createSolicitudRolSchema.parse({
				...valid,
				institucion: "  Universidad de La Habana  ",
			});

			expect(parsed.institucion).toBe("Universidad de La Habana");
		});

		it("requires the truthfulness declaration", () => {
			const result = createSolicitudRolSchema.safeParse({ ...valid, truthfulness: false });
			expect(result.success).toBe(false);
		});

		it("rejects short institution and motivation", () => {
			const result = createSolicitudRolSchema.safeParse({
				...valid,
				institucion: "AB",
				motivacion: "corta",
			});
			expect(result.success).toBe(false);
		});

		it("rejects missing academic degree or interest area", () => {
			expect(createSolicitudRolSchema.safeParse({ ...valid, grado_academico: "" }).success).toBe(
				false
			);
			expect(createSolicitudRolSchema.safeParse({ ...valid, area_interes: "" }).success).toBe(
				false
			);
		});
	});

	describe("resolveSolicitudRolSchema", () => {
		it("allows approval without observations", () => {
			const result = resolveSolicitudRolSchema.safeParse({
				decision: "aprobar",
				observaciones: "",
			});
			expect(result.success).toBe(true);
		});

		it("requires at least 10 characters when rejecting", () => {
			expect(
				resolveSolicitudRolSchema.safeParse({
					decision: "rechazar",
					observaciones: "corto",
				}).success
			).toBe(false);

			expect(
				resolveSolicitudRolSchema.safeParse({
					decision: "rechazar",
					observaciones: "Documentación institucional insuficiente.",
				}).success
			).toBe(true);
		});
	});
});
