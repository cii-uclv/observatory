import { API_ENDPOINTS } from "../";

describe("API_ENDPOINTS builders", () => {
	it("builds user endpoints without trailing slashes", () => {
		expect(API_ENDPOINTS.USERS.LIST).toBe("/users");
		expect(API_ENDPOINTS.USERS.DETAIL(7)).toBe("/users/7");
		expect(API_ENDPOINTS.USERS.ROLES(7)).toBe("/users/7/roles");
	});

	it("builds user-role endpoints, including profiles", () => {
		expect(API_ENDPOINTS.USER_ROLES.LIST).toBe("/user-roles");
		expect(API_ENDPOINTS.USER_ROLES.DETAIL(3)).toBe("/user-roles/3");
		expect(API_ENDPOINTS.USER_ROLES.PROFILES(7)).toBe("/user-roles/profiles/7");
		expect(API_ENDPOINTS.USER_ROLES.PROFILE(7, "ANA-S")).toBe("/user-roles/profiles/7/ANA-S");
	});

	it("builds role and permission endpoints", () => {
		expect(API_ENDPOINTS.ROLES.LIST).toBe("/roles");
		expect(API_ENDPOINTS.ROLES.DETAIL(4)).toBe("/roles/4");
		expect(API_ENDPOINTS.ROLES.PERMISOS(4)).toBe("/roles/4/permisos");
		expect(API_ENDPOINTS.ROLE_PERMISOS.LIST).toBe("/roles/permisos");
		expect(API_ENDPOINTS.ROLE_PERMISOS.DETAIL(9)).toBe("/roles/permisos/9");
	});
});
