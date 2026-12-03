import { queryCollection, sortItems } from "../query";

interface Row extends Record<string, unknown> {
	id: string;
	name: string;
	status: string;
	score: number;
	tags: string[];
}

const ROWS: Row[] = [
	{ id: "1", name: "Alfa", status: "activa", score: 10, tags: ["a", "b"] },
	{ id: "2", name: "beta", status: "inactiva", score: 30, tags: ["b"] },
	{ id: "3", name: "Gamma", status: "activa", score: 20, tags: ["c"] },
	{ id: "4", name: "delta", status: "obsoleta", score: 5, tags: ["a"] },
];

describe("queryCollection", () => {
	it("searches case-insensitively over the configured fields", () => {
		const result = queryCollection(ROWS, { search: "ALFA" }, { searchFields: ["name"] });

		expect(result.results.map((row) => row.id)).toEqual(["1"]);
	});

	it("filters by exact field values", () => {
		const result = queryCollection(ROWS, { status: "activa" }, { filterFields: ["status"] });

		expect(result.results.map((row) => row.id)).toEqual(["1", "3"]);
	});

	it("matches array fields by intersection and arrays of expected values", () => {
		const byTag = queryCollection(ROWS, { tags: "a" }, { filterFields: ["tags"] });
		const byStatuses = queryCollection(
			ROWS,
			{ status: ["activa", "obsoleta"] },
			{ filterFields: ["status"] }
		);

		expect(byTag.results.map((row) => row.id)).toEqual(["1", "4"]);
		expect(byStatuses.results.map((row) => row.id)).toEqual(["1", "3", "4"]);
	});

	it("orders ascending and descending by one or more fields", () => {
		const ascending = sortItems(ROWS, "score");
		const descending = sortItems(ROWS, "-status,score");

		expect(ascending.map((row) => row.id)).toEqual(["4", "1", "3", "2"]);
		expect(descending.map((row) => row.id)).toEqual(["4", "2", "1", "3"]);
	});

	it("paginates and clamps page_size to the contract maximum", () => {
		const firstPage = queryCollection(ROWS, { page: 1, page_size: 2 }, {});
		const clamped = queryCollection(ROWS, { page_size: 500 }, {});

		expect(firstPage.count).toBe(4);
		expect(firstPage.results).toHaveLength(2);
		expect(firstPage.results[0].id).toBe("1");
		expect(clamped.results).toHaveLength(4);
	});

	it("ignores unknown filter keys unless declared", () => {
		const result = queryCollection(
			ROWS,
			{ unknown: "x", status: "activa" },
			{
				filterFields: ["status"],
			}
		);

		expect(result.count).toBe(2);
	});
});
