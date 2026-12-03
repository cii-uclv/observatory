"use client";

import { usePathname } from "next/navigation";

import { Construction } from "lucide-react";

import { getBreadcrumbLabel } from "../const/navigation";
import { getWorkspaceRoleLabel } from "../const/roles";
import { useEffectiveRole } from "../hooks/useEffectiveRole";

import { EmptyState } from "./EmptyState";
import { PageHeader } from "./PageHeader";
import { RoleBadge } from "./RoleBadge";

/**
 * Placeholder for routes whose functional module is scheduled in a later
 * session. Keeps the shell navigable without inventing behavior.
 */
export function UnderConstruction() {
	const pathname = usePathname();
	const { effectiveRole } = useEffectiveRole();
	const label = getBreadcrumbLabel(pathname);

	return (
		<div className="space-y-6">
			<PageHeader
				title={label}
				description="Esta sección forma parte de la navegación del workspace y se habilitará en una sesión posterior del plan."
				meta={<RoleBadge role={effectiveRole} />}
			/>
			<EmptyState
				icon={<Construction className="size-8" />}
				title="Sección en preparación"
				description={`El módulo de ${label.toLowerCase()} aún no está implementado. La navegación y el control de acceso del rol ${getWorkspaceRoleLabel(effectiveRole)} ya están activos.`}
			/>
		</div>
	);
}
