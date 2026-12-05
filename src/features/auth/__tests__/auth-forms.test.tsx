import { renderToStaticMarkup } from "react-dom/server";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

jest.mock("next/navigation", () => ({
	useRouter: () => ({
		replace: jest.fn(),
		push: jest.fn(),
		refresh: jest.fn(),
	}),
}));

import { LoginForm } from "../components/LoginForm";
import { RegisterForm } from "../components/RegisterForm";

function createTestClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
			},
		},
	});
}

describe("UI-AUTH-01 & UI-AUTH-02 forms", () => {
	it("renders LoginForm with notices, register switch link and return link to portal home", () => {
		const client = createTestClient();
		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<LoginForm registered expired />
			</QueryClientProvider>
		);

		expect(html).toContain("Formulario de inicio de sesión");
		expect(html).toContain("Tu sesión ha expirado");
		expect(html).toContain("Cuenta creada");
		expect(html).toContain('href="/register"');
		expect(html).toContain("Volver al inicio");
		expect(html).toContain('href="/"');
	});

	it("renders RegisterForm without promising email verification and with return link to home", () => {
		const client = createTestClient();
		const html = renderToStaticMarkup(
			<QueryClientProvider client={client}>
				<RegisterForm />
			</QueryClientProvider>
		);

		expect(html).toContain("Formulario de registro de usuario");
		expect(html).not.toContain("Usaremos tu correo para verificación");
		expect(html).toContain("Usa un correo electrónico válido");
		expect(html).toContain('href="/login"');
		expect(html).toContain("Volver al inicio");
		expect(html).toContain('href="/"');
	});
});
