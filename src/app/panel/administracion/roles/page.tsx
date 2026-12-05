"use client";

import { RolesCatalogView } from "@/features/roles-admin";

import { useAdminActor } from "../use-admin-actor";

export default function AdministracionRolesPage() {
	const { actor, isReadOnly, canManageRoles } = useAdminActor();

	return <RolesCatalogView actor={actor} isReadOnly={isReadOnly} canManage={canManageRoles} />;
}
