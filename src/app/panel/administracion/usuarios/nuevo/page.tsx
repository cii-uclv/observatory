"use client";

import Link from "next/link";

import { Card } from "@/components/ui";
import { CreateUserWithRoles } from "@/features/admin-users";
import { PageHeader } from "@/features/workspace";

export default function NuevoUsuarioPage() {
	return (
		<div className="space-y-5">
			<Link
				href="/panel/administracion/usuarios"
				className="text-muted-foreground hover:text-foreground text-sm"
			>
				← Volver a usuarios
			</Link>
			<PageHeader
				title="Nuevo usuario"
				description="Crea una cuenta con sus datos de acceso, perfil unificado y asignación inicial de rol opcional."
			/>
			<Card className="p-5">
				<CreateUserWithRoles />
			</Card>
		</div>
	);
}
