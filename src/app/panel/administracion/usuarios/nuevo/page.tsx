"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Card } from "@/components/ui";
import { toCreateAdminUserInput, useCreateAdminUser, UserForm } from "@/features/admin-users";
import { PageHeader } from "@/features/workspace";

export default function NuevoUsuarioPage() {
	const router = useRouter();
	const createMutation = useCreateAdminUser();

	async function handleCreate(values: Parameters<typeof toCreateAdminUserInput>[0]) {
		const created = await createMutation.mutateAsync(toCreateAdminUserInput(values));
		router.push(`/panel/administracion/usuarios/${created.user_id}`);
	}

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
				description="Crea una cuenta con sus datos de acceso y perfil unificado."
			/>
			<Card className="p-5">
				<UserForm
					mode="create"
					cancelHref="/panel/administracion/usuarios"
					onSubmit={handleCreate}
				/>
			</Card>
		</div>
	);
}
