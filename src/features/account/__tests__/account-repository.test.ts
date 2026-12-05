import { isDataError } from "@/lib/data";
import {
	clearMockErrorScenario,
	configureMockLatency,
	getMockDb,
	mockEvents,
	resetMockDb,
	resetMockLatencyConfig,
	setMockErrorScenario,
} from "@/lib/mock";

import {
	accountRepository,
	MOCK_INVALID_PASSWORD_SENTINEL,
	resetMockAccountPasswords,
} from "../repository/account-repository";
import type { AccountActor } from "../types";

const DEMO_INV_ACTOR: AccountActor = {
	usuario_id: 7,
	nombre_usuario: "demo.investigador",
	roles: ["INV-E"],
	rol_efectivo: "INV-E",
};

const EXTERNAL_SESSION_ACTOR: AccountActor = {
	usuario_id: 999,
	nombre_usuario: "real.user",
	correo_electronico: "real.user@minem.gob.cu",
	nombres: "Laura",
	apellidos: "Méndez",
	roles: ["USR-P"],
	rol_efectivo: "USR-P",
	telefono: "+53 5 555 1234",
};

describe("accountRepository (mock)", () => {
	beforeEach(() => {
		configureMockLatency({ enabled: false });
		resetMockDb();
		resetMockAccountPasswords();
		clearMockErrorScenario();
		mockEvents.clear();
	});

	afterEach(() => {
		resetMockLatencyConfig();
	});

	it("returns profile data for a seeded user with roles and perfil_usuario fields", async () => {
		const profile = await accountRepository.getProfile(DEMO_INV_ACTOR);

		expect(profile.usuario_id).toBe(7);
		expect(profile.nombre_usuario).toBe("demo.investigador");
		expect(profile.nombres).toBe("Iván");
		expect(profile.roles).toEqual(["INV-E"]);
		expect(profile.rol_principal).toBe("INV-E");
		expect(profile.telefono).toBe("+53 7 830 0107");
	});

	it("updates own profile, persists in mock DB, and emits an audit log", async () => {
		const auditListener = jest.fn();
		mockEvents.on("audit.logged", auditListener);

		const updated = await accountRepository.updateProfile(DEMO_INV_ACTOR, 7, {
			nombres: "Iván Carlos",
			apellidos: "Investigador Senior",
			telefono: "+53 5 222 3344",
			fecha_nacimiento: "1988-09-12",
			direccion: "Vedado, La Habana",
			foto: "https://observatorio.minem.gob.cu/avatars/ivan.png",
		});

		expect(updated.nombres).toBe("Iván Carlos");
		expect(updated.telefono).toBe("+53 5 222 3344");
		expect(updated.direccion).toBe("Vedado, La Habana");

		const reloaded = await accountRepository.getProfile(DEMO_INV_ACTOR);
		expect(reloaded.nombres).toBe("Iván Carlos");
		expect(reloaded.foto).toBe("https://observatorio.minem.gob.cu/avatars/ivan.png");

		expect(auditListener).toHaveBeenCalledTimes(1);
		const lastAudit = getMockDb().logs_auditoria.at(-1);
		expect(lastAudit?.entidad_tipo).toBe("perfil_usuario");
		expect(lastAudit?.operacion).toBe("actualizar");
		expect(lastAudit?.actor_rol).toBe("INV-E");
	});

	it("forbids updating another user profile with HTTP 403", async () => {
		await expect(
			accountRepository.updateProfile(DEMO_INV_ACTOR, 1, {
				nombres: "Intruso",
				apellidos: "Test",
				telefono: null,
				fecha_nacimiento: null,
				direccion: null,
				foto: null,
			})
		).rejects.toMatchObject({
			status: 403,
			code: "FORBIDDEN",
		});
	});

	it("lazily creates a mock profile record for a real session user not in the seed", async () => {
		const updated = await accountRepository.updateProfile(EXTERNAL_SESSION_ACTOR, 999, {
			nombres: "Laura María",
			apellidos: "Méndez",
			telefono: "+53 5 999 0000",
			fecha_nacimiento: "1992-03-10",
			direccion: "Playa, La Habana",
			foto: null,
		});

		expect(updated.usuario_id).toBe(999);
		expect(updated.telefono).toBe("+53 5 999 0000");
		expect(getMockDb().perfiles_usuario.some((item) => item.usuario_id === 999)).toBe(true);
	});

	it("validates current password, rotates mock digest, and never leaks secrets in audit logs", async () => {
		await expect(
			accountRepository.changePassword(DEMO_INV_ACTOR, {
				current_password: MOCK_INVALID_PASSWORD_SENTINEL,
				new_password: "NuevaPassword123!",
			})
		).rejects.toMatchObject({
			status: 400,
			code: "INVALID_CURRENT_PASSWORD",
		});

		const firstChange = await accountRepository.changePassword(DEMO_INV_ACTOR, {
			current_password: "PasswordInicial123",
			new_password: "NuevaPassword123!",
		});

		expect(firstChange.updated).toBe(true);
		expect(JSON.stringify(firstChange)).not.toContain("NuevaPassword123!");

		const lastAudit = getMockDb().logs_auditoria.at(-1);
		expect(lastAudit?.entidad_tipo).toBe("usuario");
		expect(JSON.stringify(lastAudit)).not.toContain("NuevaPassword123!");
		expect(JSON.stringify(lastAudit)).not.toContain("PasswordInicial123");

		// Subsequent change must match the newly set password
		await expect(
			accountRepository.changePassword(DEMO_INV_ACTOR, {
				current_password: "PasswordInicial123",
				new_password: "OtraPassword456!",
			})
		).rejects.toMatchObject({
			status: 400,
			code: "INVALID_CURRENT_PASSWORD",
		});

		const secondChange = await accountRepository.changePassword(DEMO_INV_ACTOR, {
			current_password: "NuevaPassword123!",
			new_password: "OtraPassword456!",
		});
		expect(secondChange.updated).toBe(true);
	});

	it("gets and updates notification preferences, clearing digest fields when emails are disabled", async () => {
		const initial = await accountRepository.getNotificationPreferences(DEMO_INV_ACTOR);
		expect(initial.preferencia_notificacion).toBe("inmediata");
		expect(initial.acepta_emails).toBe(true);

		const weekly = await accountRepository.updateNotificationPreferences(DEMO_INV_ACTOR, {
			preferencia_notificacion: "semanal",
			digest_dia_semana: "jueves",
			digest_hora: "09:30",
			acepta_emails: true,
		});
		expect(weekly.preferencia_notificacion).toBe("semanal");
		expect(weekly.digest_dia_semana).toBe("jueves");
		expect(weekly.digest_hora).toBe("09:30");

		const disabled = await accountRepository.updateNotificationPreferences(DEMO_INV_ACTOR, {
			preferencia_notificacion: "semanal",
			digest_dia_semana: "jueves",
			digest_hora: "09:30",
			acepta_emails: false,
		});
		expect(disabled.acepta_emails).toBe(false);
		expect(disabled.digest_dia_semana).toBeNull();
		expect(disabled.digest_hora).toBeNull();
	});

	it("propagates opt-in mock error scenarios as DataError", async () => {
		setMockErrorScenario("rate_limit");

		try {
			await accountRepository.getProfile(DEMO_INV_ACTOR);
			fail("Expected getProfile to reject under rate_limit scenario");
		} catch (error) {
			expect(isDataError(error)).toBe(true);
			if (isDataError(error)) {
				expect(error.status).toBe(429);
			}
		}
	});
});
