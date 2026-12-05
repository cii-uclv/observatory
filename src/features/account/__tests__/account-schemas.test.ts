import {
	changePasswordSchema,
	notificationPreferencesSchema,
	profileSchema,
} from "../schemas/account";

describe("account Zod schemas", () => {
	describe("profileSchema", () => {
		it("accepts a valid profile and normalizes empty optional fields to null", () => {
			const parsed = profileSchema.safeParse({
				nombres: "  Iván  ",
				apellidos: " Investigador ",
				telefono: "  ",
				fecha_nacimiento: "",
				direccion: undefined,
				foto: "",
			});

			expect(parsed.success).toBe(true);
			if (parsed.success) {
				expect(parsed.data).toEqual({
					nombres: "Iván",
					apellidos: "Investigador",
					telefono: null,
					fecha_nacimiento: null,
					direccion: null,
					foto: null,
				});
			}
		});

		it("rejects invalid phone, calendar date, and non-http photo URLs", () => {
			const parsed = profileSchema.safeParse({
				nombres: "Iván",
				apellidos: "Investigador",
				telefono: "abc",
				fecha_nacimiento: "2026-02-30",
				direccion: "La Habana",
				foto: "javascript:alert(1)",
			});

			expect(parsed.success).toBe(false);
			if (!parsed.success) {
				const paths = parsed.error.issues.map((issue) => issue.path.join("."));
				expect(paths).toEqual(expect.arrayContaining(["telefono", "fecha_nacimiento", "foto"]));
			}
		});
	});

	describe("changePasswordSchema", () => {
		it("accepts a valid password change", () => {
			const parsed = changePasswordSchema.safeParse({
				current_password: "OldPassword123",
				new_password: "NewPassword456",
				confirm_password: "NewPassword456",
			});

			expect(parsed.success).toBe(true);
		});

		it("rejects mismatched confirmation and identical new password", () => {
			const mismatch = changePasswordSchema.safeParse({
				current_password: "Password123",
				new_password: "NewPassword456",
				confirm_password: "DifferentPassword",
			});
			expect(mismatch.success).toBe(false);
			if (!mismatch.success) {
				expect(mismatch.error.issues[0].path).toEqual(["confirm_password"]);
			}

			const same = changePasswordSchema.safeParse({
				current_password: "Password123",
				new_password: "Password123",
				confirm_password: "Password123",
			});
			expect(same.success).toBe(false);
			if (!same.success) {
				expect(same.error.issues.map((issue) => issue.path.join("."))).toContain("new_password");
			}
		});
	});

	describe("notificationPreferencesSchema", () => {
		it("requires day and time for weekly digest when acepta_emails is true", () => {
			const parsed = notificationPreferencesSchema.safeParse({
				preferencia_notificacion: "semanal",
				digest_dia_semana: null,
				digest_hora: null,
				acepta_emails: true,
			});

			expect(parsed.success).toBe(false);
			if (!parsed.success) {
				const paths = parsed.error.issues.map((issue) => issue.path.join("."));
				expect(paths).toEqual(expect.arrayContaining(["digest_dia_semana", "digest_hora"]));
			}
		});

		it("allows null digest schedule when acepta_emails is false", () => {
			const parsed = notificationPreferencesSchema.safeParse({
				preferencia_notificacion: "semanal",
				digest_dia_semana: null,
				digest_hora: null,
				acepta_emails: false,
			});

			expect(parsed.success).toBe(true);
		});

		it("rejects invalid 24h time values", () => {
			const parsed = notificationPreferencesSchema.safeParse({
				preferencia_notificacion: "diaria",
				digest_dia_semana: null,
				digest_hora: "25:99",
				acepta_emails: true,
			});

			expect(parsed.success).toBe(false);
			if (!parsed.success) {
				expect(parsed.error.issues[0].path).toEqual(["digest_hora"]);
			}
		});
	});
});
