"use client";

import { useEffect, useState } from "react";

import { getMockDb, onMockDbChange } from "@/lib/mock";

import { summarizeDatabase } from "../lib/summary";
import type { WorkspaceRole, WorkspaceSummary } from "../types";

/**
 * Reads aggregate counters from the shared mock snapshot and stays in sync
 * with mock mutations (role switch, demo reset, future transitions).
 */
export function useMockSummary(role: WorkspaceRole): WorkspaceSummary | null {
	const [summary, setSummary] = useState<WorkspaceSummary | null>(null);

	useEffect(() => {
		const update = () => setSummary(summarizeDatabase(getMockDb(), role));

		update();
		return onMockDbChange(update);
	}, [role]);

	return summary;
}
