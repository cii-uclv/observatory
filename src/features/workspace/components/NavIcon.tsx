import { Home, Settings } from "lucide-react";

import type { WorkspaceNavIcon } from "../types";

const ICONS = {
	home: Home,
	settings: Settings,
} satisfies Record<WorkspaceNavIcon, typeof Home>;

export function NavIcon({ name, className }: { name: WorkspaceNavIcon; className?: string }) {
	const Icon = ICONS[name] ?? Home;
	return <Icon className={className} aria-hidden="true" />;
}
