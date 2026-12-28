import { renderToStaticMarkup } from "react-dom/server";

import { ApiError, ApiErrorType, defaultClient } from "@/lib/api/api-client";

import { UserForm } from "../components/UserForm";
import { UserStatusBadge } from "../components/UserStatusBadge";
import {
	getAdminUserDisplayName,
	getAdminUserFormErrors,
	toCreateAdminUserInput,
	toUpdateAdminUserInput,
} from "../lib/helpers";
import { createAdminUserSchema, updateAdminUserSchema } from "../schemas";
import { listAdminUserRoles, listAdminUsers } from "../service/admin-users";
import type { AdminUser, AdminUserFormValues } from "../types";

const baseValues: AdminUserFormValues = {
	username: "analista1",
	email: "Analista@Example.com ",
	password: "secreta123",
	first_name: "Ana ",
	last_name: " Pérez ",
	phone: "+53 5555 5555",
	birth_date: "1990-05-10",
	address: "Calle 1 ",
	is_active: true,
	is_staff: false,
	is_superuser: false,
};

const baseUser: AdminUser = {
	user_id: 7,
	username: "analista1",
	email: "analista@example.com",
	first_name: "Ana",
	last_name: "Pérez",
	phone: null,
	birth_date: null,
	address: null,
	is_active: true,
	is_staff: false,
	is_superuser: false,
	date_joined: "2026-01-02T10:00:00Z",
	created_at: "2026-01-02T10:00:00Z",
	updated_at: null,
	last_login: null,
};

describe("admin-users schemas", () => {
	it("requires password and validates lengths on creation", () => {
		expect(createAdminUserSchema.safeParse(baseValues).success).toBe(true);
		expect(createAdminUserSchema.safeParse({ ...baseValues, password: "short" }).success).toBe(
			false
		);
		expect(createAdminUserSchema.safeParse({ ...baseValues, username: "ab" }).success).toBe(false);
		expect(createAdminUserSchema.safeParse({ ...baseValues, email: "no-es-correo" }).success).toBe(
			false
		);
	});

	it("allows an empty password on update but validates a non-empty one", () => {
		expect(updateAdminUserSchema.safeParse({ ...baseValues, password: "" }).success).toBe(true);
		expect(updateAdminUserSchema.safeParse({ ...baseValues, password: "12345678" }).success).toBe(
			true
		);
		expect(updateAdminUserSchema.safeParse({ ...baseValues, password: "123" }).success).toBe(false);
	});

	it("rejects invalid phones and future birth dates", () => {
		expect(adminPhoneIsValid("123")).toBe(false);
		expect(adminPhoneIsValid("+53 5555 5555")).toBe(true);
		expect(
			createAdminUserSchema.safeParse({ ...baseValues, birth_date: "2999-01-01" }).success
		).toBe(false);
		expect(createAdminUserSchema.safeParse({ ...baseValues, birth_date: "" }).success).toBe(true);
	});
});

function adminPhoneIsValid(phone: string): boolean {
	return createAdminUserSchema.safeParse({ ...baseValues, phone }).success;
}

describe("admin-users helpers", () => {
	it("normalizes create payloads and keeps optional empty fields as null", () => {
		const payload = toCreateAdminUserInput({
			...baseValues,
			phone: "  ",
			birth_date: "",
			address: "  ",
		});

		expect(payload).toMatchObject({
			username: "analista1",
			email: "analista@example.com",
			first_name: "Ana",
			last_name: "Pérez",
			phone: null,
			birth_date: null,
			address: null,
			password: "secreta123",
		});
	});

	it("omits the password on update when it is empty and includes it when provided", () => {
		const withoutPassword = toUpdateAdminUserInput({ ...baseValues, password: "" });
		expect(withoutPassword).not.toHaveProperty("password");

		const withPassword = toUpdateAdminUserInput({ ...baseValues, password: "nueva1234" });
		expect(withPassword.password).toBe("nueva1234");
	});

	it("derives a display name with username fallback", () => {
		expect(getAdminUserDisplayName(baseUser)).toBe("Ana Pérez");
		expect(
			getAdminUserDisplayName({ ...baseUser, first_name: "", last_name: "", username: "solo" })
		).toBe("solo");
	});

	it("maps Django validation errors to the matching field and cleans ErrorDetail", () => {
		const error = new ApiError(
			"username: [ErrorDetail(string='Ya existe un usuario con ese nombre.', code='unique')]",
			ApiErrorType.CLIENT,
			400,
			undefined,
			{
				message:
					"username: [ErrorDetail(string='Ya existe un usuario con ese nombre.', code='unique')]",
			}
		);

		expect(getAdminUserFormErrors(error)).toEqual({
			username: "Ya existe un usuario con ese nombre.",
		});
	});

	it("maps non-field errors to a general submit error", () => {
		const error = new ApiError("Acceso denegado", ApiErrorType.CLIENT, 403, undefined, {
			message: "Acceso denegado",
		});

		expect(getAdminUserFormErrors(error)).toEqual({ submit: "Acceso denegado" });
	});
});

describe("admin-users service", () => {
	const getSpy = jest.spyOn(defaultClient, "get");

	afterEach(() => {
		getSpy.mockReset();
	});

	it("sends list filters and reads paginated data from the envelope", async () => {
		const page = {
			count: 1,
			total_pages: 1,
			current_page: 1,
			next_page: null,
			prev_page: null,
			results: [baseUser],
		};
		getSpy.mockResolvedValue({ code: 200, status: "OK", message: "ok", data: page });

		const result = await listAdminUsers({
			search: "ana",
			is_active: true,
			is_staff: false,
			is_superuser: true,
			include_inactive: true,
			page: 2,
			page_size: 20,
		});

		expect(result).toEqual(page);
		expect(getSpy).toHaveBeenCalledWith(
			"/users",
			expect.objectContaining({
				raw: true,
				params: {
					search: "ana",
					is_active: true,
					is_staff: false,
					is_superuser: true,
					include_inactive: true,
					page: 2,
					page_size: 20,
				},
			})
		);
	});

	it("requests the roles-by-user endpoint with its filters", async () => {
		getSpy.mockResolvedValue({
			code: 200,
			status: "OK",
			message: "ok",
			data: {
				count: 0,
				total_pages: 0,
				current_page: 1,
				next_page: null,
				prev_page: null,
				results: [],
			},
		});

		await listAdminUserRoles(7, {
			temporal_status: "VIGENTE",
			ordering: "role_priority",
			page: 3,
			page_size: 10,
		});

		expect(getSpy).toHaveBeenCalledWith(
			"/users/7/roles",
			expect.objectContaining({
				raw: true,
				params: {
					temporal_status: "VIGENTE",
					ordering: "role_priority",
					page: 3,
					page_size: 10,
				},
			})
		);
	});
});

describe("admin-users components (SSR)", () => {
	it("renders the create form with required password and grouped sections", () => {
		const html = renderToStaticMarkup(
			<UserForm
				mode="create"
				cancelHref="/panel/administracion/usuarios"
				onSubmit={async () => undefined}
			/>
		);

		expect(html).toContain("Datos de acceso");
		expect(html).toContain("Datos personales");
		expect(html).toContain("Contraseña");
		expect(html).toContain("Crear usuario");
		expect(html).not.toContain("conservar la contraseña actual");
	});

	it("renders extra creation content before the submit actions", () => {
		const html = renderToStaticMarkup(
			<UserForm
				mode="create"
				cancelHref="/panel/administracion/usuarios"
				onSubmit={async () => undefined}
			>
				<p>Asignación inicial de rol</p>
			</UserForm>
		);

		expect(html).toContain("Asignación inicial de rol");
		expect(html.indexOf("Asignación inicial de rol")).toBeLessThan(html.indexOf("Crear usuario"));
	});

	it("renders password as optional in edit mode", () => {
		const html = renderToStaticMarkup(
			<UserForm
				mode="edit"
				initialData={baseUser}
				cancelHref="/panel/administracion/usuarios"
				onSubmit={async () => undefined}
			/>
		);

		expect(html).toContain("Nueva contraseña");
		expect(html).toContain("conservar la contraseña actual");
		expect(html).toContain("Actualizar usuario");
	});

	it("renders account and privilege badges", () => {
		const html = renderToStaticMarkup(
			<UserStatusBadge user={{ ...baseUser, is_staff: true, is_superuser: true }} />
		);
		expect(html).toContain("Activo");
		expect(html).toContain("Staff");
		expect(html).toContain("Superusuario");
	});
});
