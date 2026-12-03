import type { RoleCategory, SystemRole } from "../types";

import { RoleCard } from "./RoleCard";

interface RoleSectionProps {
	category: RoleCategory;
	roles: readonly SystemRole[];
}

export function RoleSection({ category, roles }: RoleSectionProps) {
	const titleId = `${category.id}-roles-title`;

	return (
		<section id={category.id} aria-labelledby={titleId} className="scroll-mt-32">
			<div className="grid gap-8 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] lg:gap-14">
				<header className="self-start lg:sticky lg:top-28">
					<h2
						id={titleId}
						className="text-foreground text-3xl font-bold tracking-tight md:text-4xl"
					>
						{category.title}
					</h2>
					<p className="text-muted-foreground mt-4 max-w-md leading-relaxed">
						{category.description}
					</p>
					<p className="text-primary mt-5 font-mono text-xs font-semibold tracking-[0.14em] uppercase">
						{roles.length} {roles.length === 1 ? "rol" : "roles"}
					</p>
				</header>

				<div className="flex flex-col gap-4">
					{roles.map((role) => (
						<RoleCard key={role.code} role={role} />
					))}
				</div>
			</div>
		</section>
	);
}
