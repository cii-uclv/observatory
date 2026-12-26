import { UserList } from "@/features/users";
import { PageHeader } from "@/features/workspace";

export const dynamic = "force-dynamic";

export default function AdministracionUsuariosPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="Usuarios" description="Consulta y administra las cuentas del sistema." />
			<UserList />
		</div>
	);
}
