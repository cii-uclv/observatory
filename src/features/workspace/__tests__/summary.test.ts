import { createSeedDatabase } from "@/lib/mock";

import { summarizeDatabase } from "../lib/summary";

describe("summarizeDatabase", () => {
	it("aggregates seeded solicitudes, fuentes, usuarios, auditoria and historial", () => {
		const db = createSeedDatabase();
		const summary = summarizeDatabase(db, "ADM-S");

		expect(summary.solicitudes).toEqual({
			total: 4,
			activas: 3,
			publicadas: 1,
			registradas: 1,
			enValidacion: 1,
			enAnalisis: 1,
			enRevision: 0,
			enConciliacion: 0,
			recurrentes: 2,
		});

		expect(summary.fuentes).toEqual({
			total: 4,
			activas: 2,
			preliminares: 1,
		});

		expect(summary.usuarios).toEqual({
			total: db.usuarios.length,
			activos: db.usuarios.length,
		});

		expect(summary.auditoria.total).toBe(db.logs_auditoria.length);
		expect(summary.historial.total).toBe(db.historial_solicitud.length);
	});

	it("filters notification counts by the active role", () => {
		const db = createSeedDatabase();

		expect(summarizeDatabase(db, "INV-E").notificaciones).toEqual({
			total: 2,
			noLeidas: 1,
		});

		expect(summarizeDatabase(db, "GES-I").notificaciones).toEqual({
			total: 1,
			noLeidas: 1,
		});

		expect(summarizeDatabase(db, "ANA-S").notificaciones).toEqual({
			total: 1,
			noLeidas: 1,
		});

		expect(summarizeDatabase(db, "USR-P").notificaciones).toEqual({
			total: 0,
			noLeidas: 0,
		});
	});
});
