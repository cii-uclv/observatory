"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui";
import { UsersManager } from "@/features/admin-users";
import { useSession } from "@/features/auth";
import { PageHeader } from "@/features/workspace";

export default function AdministracionUsuariosPage() {
	const { session } = useSession();

	return (
		<div className="space-y-5">
			<PageHeader
				title="Usuarios"
				description="Consulta y administra las cuentas del sistema."
				actions={
					<Link
						href="/panel/administracion/usuarios/nuevo"
						className={buttonVariants({ size: "sm" })}
					>
						Nuevo usuario
					</Link>
				}
			/>
			<UsersManager currentUserId={session?.user.user_id} />
		</div>
	);
}
