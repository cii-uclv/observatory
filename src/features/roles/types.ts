import type { LucideIcon } from "lucide-react";

export type RoleCategoryId = "public" | "institutional" | "leadership";

export type RoleAccessLevel = "public" | "external" | "institutional" | "strategic";

export interface RoleCategory {
	id: RoleCategoryId;
	title: string;
	description: string;
}

export interface SystemRole {
	code: string;
	name: string;
	category: RoleCategoryId;
	summary: string;
	capabilities: readonly string[];
	boundaries: readonly string[];
	access: RoleAccessLevel;
	accessLabel: string;
	requestable?: boolean;
	featured?: boolean;
	icon: LucideIcon;
}

export type CapabilityLevel = "full" | "partial" | "none";

export interface CapabilityRow {
	capability: string;
	levels: Record<string, CapabilityLevel>;
}
