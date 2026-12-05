"use client";

import { CatalogAdminView } from "@/features/catalogs";

import { useAdminActor } from "../use-admin-actor";

export default function AdministracionCatalogosPage() {
	const { actor, isReadOnly, canManageCatalogs } = useAdminActor();

	return <CatalogAdminView actor={actor} isReadOnly={isReadOnly} canManage={canManageCatalogs} />;
}
