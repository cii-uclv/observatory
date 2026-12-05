"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";

import { RoleDetailView } from "@/features/roles-admin";
import { NotFoundState } from "@/features/workspace";

import { useAdminActor } from "../../use-admin-actor";

function RoleDetailContent() {
	const params = useParams<{ id: string }>();
	const roleCode = decodeURIComponent(params.id ?? "");
	const { actor, isReadOnly, canManageRoles } = useAdminActor();

	return (
		<RoleDetailView
			roleCode={roleCode}
			actor={actor}
			isReadOnly={isReadOnly}
			canManage={canManageRoles}
			notFoundFallback={
				<NotFoundState detail={`No existe un rol registrado con el código "${roleCode}".`} />
			}
		/>
	);
}

export default function AdministracionRoleDetailPage() {
	return (
		<Suspense fallback={null}>
			<RoleDetailContent />
		</Suspense>
	);
}
