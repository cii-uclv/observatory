import {
	catalogItemFormSchema,
	createCatalogItemSchema,
	parseMetadataJson,
	updateCatalogItemSchema,
} from "../schemas";

describe("catalog schemas (M17)", () => {
	it("accepts lowercase, uppercase and slug codes", () => {
		for (const codigo of ["personas", "EN_VALIDACION_TECNICA", "tecnologias-de-la-informacion"]) {
			const parsed = createCatalogItemSchema.safeParse({ codigo, nombre: "Valor válido" });
			expect(parsed.success).toBe(true);
		}
	});

	it("rejects malformed codes and short names", () => {
		expect(createCatalogItemSchema.safeParse({ codigo: "a", nombre: "X" }).success).toBe(false);
		expect(
			createCatalogItemSchema.safeParse({ codigo: "con espacios", nombre: "Nombre" }).success
		).toBe(false);
	});

	it("requires activo when updating and preserves metadata objects", () => {
		expect(updateCatalogItemSchema.safeParse({ nombre: "Nombre" }).success).toBe(false);

		const parsed = updateCatalogItemSchema.safeParse({
			nombre: "Quincenal",
			activo: true,
			metadata: { dias: 15 },
		});
		expect(parsed.success).toBe(true);
		if (parsed.success) {
			expect(parsed.data.metadata).toEqual({ dias: 15 });
		}
	});

	it("validates metadata JSON in the form schema", () => {
		const base = {
			codigo: "valor",
			nombre: "Valor",
			activo: true,
			metadata_json: "",
		};

		expect(catalogItemFormSchema.safeParse(base).success).toBe(true);
		expect(
			catalogItemFormSchema.safeParse({ ...base, metadata_json: '{"dias": 15}' }).success
		).toBe(true);
		expect(catalogItemFormSchema.safeParse({ ...base, metadata_json: "[1, 2, 3]" }).success).toBe(
			false
		);
		expect(catalogItemFormSchema.safeParse({ ...base, metadata_json: "{no-json}" }).success).toBe(
			false
		);
	});

	it("parses metadata JSON and tolerates empty input", () => {
		expect(parseMetadataJson("")).toBeUndefined();
		expect(parseMetadataJson(undefined)).toBeUndefined();
		expect(parseMetadataJson('{"dias": 15}')).toEqual({ dias: 15 });
	});
});
