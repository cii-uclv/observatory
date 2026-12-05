import { renderToStaticMarkup } from "react-dom/server";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { NotificationPreferencesForm } from "../components/NotificationPreferencesForm";
import { ProfileForm } from "../components/ProfileForm";
import { SecurityForm } from "../components/SecurityForm";
import { accountProfileQueryKey } from "../hooks/useAccountProfile";
import { notificationPreferencesQueryKey } from "../hooks/useNotificationPreferences";
import type { AccountActor, AccountProfile, NotificationPreferences } from "../types";

const DEMO_ACTOR: AccountActor = {
	usuario_id: 7,
	nombre_usuario: "demo.investigador",
	correo_electronico: "demo.investigador@observatorio.test",
	nombres: "Iván",
	apellidos: "Investigador",
	roles: ["INV-E", "USR-P"],
	rol_efectivo: "INV-E",
};

const FIXTURE_PROFILE: AccountProfile = {
	usuario_id: 7,
	nombre_usuario: "demo.investigador",
	correo_electronico: "demo.investigador@observatorio.test",
	nombres: "Iván",
	apellidos: "Investigador",
	roles: ["INV-E", "USR-P"],
	rol_principal: "INV-E",
	activo: true,
	telefono: "+53 7 830 0107",
	fecha_nacimiento: "1987-05-17",
	direccion: "Av. Salvador Allende #666",
	foto: null,
	actualizado_en: "2026-01-14T09:00:00.000Z",
};

function createTestClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
				staleTime: Infinity,
			},
		},
	});
}

describe("ProfileForm (UI-APP-03)", () => {
	it("renders a loading skeleton when actor is not ready", () => {
		const client = createTestClient();
		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<ProfileForm actor={null} />
			</QueryClientProvider>
		);

		expect(html).toContain('aria-busy="true"');
		expect(html).toContain("Cargando perfil");
	});

	it("renders editable profile fields, active roles, account status and security link", () => {
		const client = createTestClient();
		client.setQueryData(accountProfileQueryKey(DEMO_ACTOR.usuario_id), FIXTURE_PROFILE);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<ProfileForm actor={DEMO_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain("Formulario de perfil de usuario");
		expect(html).toContain("demo.investigador");
		expect(html).toContain("Iván");
		expect(html).toContain('name="telefono"');
		expect(html).toContain('name="fecha_nacimiento"');
		expect(html).toContain('name="direccion"');
		expect(html).toContain('name="foto"');
		expect(html).toContain("INV-E");
		expect(html).toContain("USR-P");
		expect(html).toContain("Cuenta activa");
		expect(html).toContain('href="/panel/mi-cuenta/seguridad"');
	});

	it("shows a read-only alert when SIS-O read-only mode is active", () => {
		const client = createTestClient();
		client.setQueryData(accountProfileQueryKey(DEMO_ACTOR.usuario_id), FIXTURE_PROFILE);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<ProfileForm actor={DEMO_ACTOR} isReadOnly />
			</QueryClientProvider>
		);

		expect(html).toContain("Modo de solo lectura");
	});
});

describe("SecurityForm (UI-APP-04)", () => {
	it("renders password fields with accessible visibility toggles and recommendations without session history", () => {
		const client = createTestClient();
		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SecurityForm actor={DEMO_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain("Formulario de cambio de contraseña");
		expect(html).toContain("Contraseña actual");
		expect(html).toContain("Nueva contraseña");
		expect(html).toContain("Confirmar nueva contraseña");
		expect(html).toContain("Mostrar contraseña actual");
		expect(html).toContain("Recomendaciones");
		expect(html).not.toContain("Historial de sesiones");
	});

	it("shows a read-only notice when isReadOnly is true", () => {
		const client = createTestClient();
		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<SecurityForm actor={DEMO_ACTOR} isReadOnly />
			</QueryClientProvider>
		);

		expect(html).toContain("Modo de solo lectura");
	});
});

describe("NotificationPreferencesForm (UI-APP-05)", () => {
	it("renders a loading skeleton when actor is null", () => {
		const client = createTestClient();
		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<NotificationPreferencesForm actor={null} />
			</QueryClientProvider>
		);

		expect(html).toContain('aria-busy="true"');
		expect(html).toContain("Cargando preferencias");
	});

	it("renders switch, weekly digest controls, live summary and restore/save actions", () => {
		const client = createTestClient();
		const weeklyPreferences: NotificationPreferences = {
			preferencia_notificacion: "semanal",
			digest_dia_semana: "jueves",
			digest_hora: "09:30",
			acepta_emails: true,
			actualizado_en: "2026-01-14T09:00:00.000Z",
		};
		client.setQueryData(notificationPreferencesQueryKey(DEMO_ACTOR.usuario_id), weeklyPreferences);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<NotificationPreferencesForm actor={DEMO_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain('role="switch"');
		expect(html).toContain('aria-checked="true"');
		expect(html).toContain("Programación del digest");
		expect(html).toContain("Día de la semana");
		expect(html).toContain("Hora de envío (24h)");
		expect(html).toContain("Resumen actual");
		expect(html).toContain("jueves");
		expect(html).toContain("09:30");
		expect(html).toContain("Restaurar valores por defecto");
		expect(html).toContain("Guardar preferencias");
	});

	it("hides digest schedule and summarizes disabled emails when acepta_emails is false", () => {
		const client = createTestClient();
		const disabledEmailPrefs: NotificationPreferences = {
			preferencia_notificacion: "semanal",
			digest_dia_semana: null,
			digest_hora: null,
			acepta_emails: false,
			actualizado_en: "2026-01-14T09:00:00.000Z",
		};
		client.setQueryData(notificationPreferencesQueryKey(DEMO_ACTOR.usuario_id), disabledEmailPrefs);

		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<NotificationPreferencesForm actor={DEMO_ACTOR} />
			</QueryClientProvider>
		);

		expect(html).toContain('aria-checked="false"');
		expect(html).toContain("Correos desactivados");
		expect(html).not.toContain("Programación del digest");
	});
});
