/**
 * Stable, human-readable mock identifiers (`SOL-0001`, `FUE-0001`, ...).
 */

export function formatMockId(prefix: string, value: number, width = 4): string {
	return `${prefix}-${String(value).padStart(width, "0")}`;
}

export function parseMockId(id: string): number | null {
	const match = /-(\d+)$/.exec(id);
	if (!match) {
		return null;
	}

	const value = Number.parseInt(match[1], 10);
	return Number.isFinite(value) ? value : null;
}

/**
 * Returns the next sequential id for a collection, ignoring malformed ids.
 */
export function nextMockId(prefix: string, existingIds: readonly string[], width = 4): string {
	const max = existingIds.reduce((current, id) => {
		const parsed = parseMockId(id);
		return parsed !== null && parsed > current ? parsed : current;
	}, 0);

	return formatMockId(prefix, max + 1, width);
}
