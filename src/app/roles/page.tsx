import type { Metadata } from "next";

import {
	AccessNote,
	CapabilityMatrix,
	getRolesByCategory,
	ROLE_CATEGORIES,
	RoleSection,
	RolesHero,
	RolesIndex,
	WorkflowSection,
} from "@/features/roles";

export const metadata: Metadata = {
	title: "Roles del Observatorio | OCEM",
	description:
		"Conoce los roles del Observatorio Cubano de Energía y Minas, sus responsabilidades, niveles de acceso y cómo se obtiene acceso al sistema.",
};

export default function RolesPage() {
	return (
		<main className="bg-background min-h-screen">
			<RolesHero />
			<RolesIndex />

			<div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
				<div className="flex flex-col gap-20 md:gap-28">
					{ROLE_CATEGORIES.map((category) => (
						<RoleSection
							key={category.id}
							category={category}
							roles={getRolesByCategory(category.id)}
						/>
					))}
				</div>
			</div>

			<CapabilityMatrix />
			<WorkflowSection />

			<div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
				<AccessNote />
			</div>
		</main>
	);
}
