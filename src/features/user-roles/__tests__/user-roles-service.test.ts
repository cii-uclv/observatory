import { defaultClient } from "@/lib/api/api-client";

import {
	listRoleOptions,
	listUserOptions,
	listUserRoleAssignments,
	listUserRolesByUser,
} from "../service/user-roles";

const getSpy = jest.spyOn(defaultClient, "get");

afterEach(() => {
	getSpy.mockReset();
});

function emptyPage<T>() {
	return {
		count: 0,
		total_pages: 0,
		current_page: 1,
		next_page: null,
		prev_page: null,
		results: [] as T[],
	};
}

describe("user-roles service filters", () => {
	it("forwards every supported assignment filter", async () => {
		getSpy.mockResolvedValue({
			code: 200,
			status: "OK",
			message: "ok",
			data: emptyPage(),
		});

		await listUserRoleAssignments({
			user_id: 12,
			role_id: 4,
			is_active: true,
			temporal_status: "VIGENTE",
			search: "ana",
			ordering: "recent",
			page: 2,
			page_size: 10,
		});

		expect(getSpy).toHaveBeenCalledWith(
			"/user-roles/",
			expect.objectContaining({
				raw: true,
				params: {
					user_id: 12,
					role_id: 4,
					is_active: true,
					temporal_status: "VIGENTE",
					search: "ana",
					ordering: "recent",
					page: 2,
					page_size: 10,
				},
			})
		);
	});

	it("lists roles for a specific user endpoint", async () => {
		getSpy.mockResolvedValue({
			code: 200,
			status: "OK",
			message: "ok",
			data: emptyPage(),
		});

		await listUserRolesByUser(12, { temporal_status: "VENCIDO", page: 1 });

		expect(getSpy).toHaveBeenCalledWith(
			"/users/12/roles/",
			expect.objectContaining({
				raw: true,
				params: { temporal_status: "VENCIDO", page: 1 },
			})
		);
	});

	it("loads user options from the users endpoint with search and page size", async () => {
		getSpy.mockResolvedValue({
			code: 200,
			status: "OK",
			message: "ok",
			data: emptyPage(),
		});

		await listUserOptions("  ana  ");

		expect(getSpy).toHaveBeenCalledWith(
			"/users/",
			expect.objectContaining({
				raw: true,
				params: { search: "ana", page_size: 100 },
			})
		);
	});

	it("loads active roles and restricts to assignable ones when requested", async () => {
		getSpy.mockResolvedValue({
			code: 200,
			status: "OK",
			message: "ok",
			data: emptyPage(),
		});

		await listRoleOptions({ assignableOnly: true });

		expect(getSpy).toHaveBeenCalledWith(
			"/roles/",
			expect.objectContaining({
				raw: true,
				params: { is_active: true, is_assignable: true, page_size: 100 },
			})
		);

		await listRoleOptions();

		expect(getSpy).toHaveBeenLastCalledWith(
			"/roles/",
			expect.objectContaining({
				raw: true,
				params: { is_active: true, page_size: 100 },
			})
		);
	});
});
