"use client";

import { PermissionsCatalogView } from "@/features/roles-admin";

import { useAdminActor } from "../use-admin-actor";

export default function AdministracionPermisosPage() {
	const { actor, isReadOnly, canManageRoles } = useAdminActor();

	return (
		<PermissionsCatalogView actor={actor} isReadOnly={isReadOnly} canManage={canManageRoles} />
	);
}
