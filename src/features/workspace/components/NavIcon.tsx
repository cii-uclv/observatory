import {
	BarChart3,
	Bell,
	BellRing,
	ClipboardCheck,
	Compass,
	Database,
	Download,
	FileText,
	Home,
	LayoutDashboard,
	Mail,
	Newspaper,
	Repeat,
	Scale,
	ScrollText,
	Settings,
	ShieldCheck,
	Tags,
	TrendingUp,
	Trophy,
	UserPlus,
	UserRound,
	Users,
	Video,
} from "lucide-react";

import type { WorkspaceNavIcon } from "../types";

const ICONS = {
	home: Home,
	bell: Bell,
	"file-text": FileText,
	"clipboard-check": ClipboardCheck,
	scale: Scale,
	"user-plus": UserPlus,
	repeat: Repeat,
	database: Database,
	download: Download,
	tags: Tags,
	"shield-check": ShieldCheck,
	"bar-chart": BarChart3,
	"layout-dashboard": LayoutDashboard,
	"bell-ring": BellRing,
	newspaper: Newspaper,
	mail: Mail,
	compass: Compass,
	users: Users,
	video: Video,
	"trending-up": TrendingUp,
	trophy: Trophy,
	"scroll-text": ScrollText,
	settings: Settings,
	"user-round": UserRound,
} satisfies Record<WorkspaceNavIcon, typeof Home>;

export function NavIcon({ name, className }: { name: WorkspaceNavIcon; className?: string }) {
	const Icon = ICONS[name] ?? Home;
	return <Icon className={className} aria-hidden="true" />;
}
