"use client";

import { useSession } from "@/features/auth";
import { RoleDashboard, useEffectiveRole, useMockDashboard } from "@/features/workspace";

export default function PanelPage() {
	const { effectiveRole } = useEffectiveRole();
	const dashboard = useMockDashboard(effectiveRole);
	const { session } = useSession();

	return (
		<RoleDashboard
			role={effectiveRole}
			dashboard={dashboard}
			userName={session?.user.first_name || session?.user.username}
		/>
	);
}
