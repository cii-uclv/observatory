import { devices, expect, test } from "@playwright/test";

test.use({ ...devices["Pixel 7"] });

test.describe("Roles en móvil", () => {
	test("la página no se expande horizontalmente y la matriz conserva su scroll interno", async ({
		page,
	}) => {
		await page.goto("/roles");

		await expect(page.locator("#capacidades table")).toBeVisible();

		const metrics = await page.evaluate(() => {
			const root = document.documentElement;
			const container = document.querySelector("#capacidades table")?.parentElement;

			if (!container) return null;

			container.scrollLeft = 200;
			const firstColumn = document.querySelector("#capacidades tbody th");
			const containerRect = container.getBoundingClientRect();
			const firstColumnRect = firstColumn?.getBoundingClientRect();

			return {
				clientWidth: root.clientWidth,
				scrollWidth: root.scrollWidth,
				innerWidth: window.innerWidth,
				containerScrollLeft: container.scrollLeft,
				firstColumnScrollsWithTable:
					firstColumnRect != null && firstColumnRect.left < containerRect.left - 100,
			};
		});

		expect(metrics).not.toBeNull();
		expect(metrics?.scrollWidth).toBe(metrics?.clientWidth);
		expect(metrics?.innerWidth).toBe(metrics?.clientWidth);
		expect(metrics?.containerScrollLeft).toBeGreaterThan(0);
		expect(metrics?.firstColumnScrollsWithTable).toBe(true);
	});
});
