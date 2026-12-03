import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { getRolesByCategory, SYSTEM_ROLES } from "../const/system-roles";
import type { RoleCategoryId } from "../types";

const ACCESS_LEVELS: { label: string; category: RoleCategoryId }[] = [
	{ label: "Público", category: "public" },
	{ label: "Institucional", category: "institutional" },
	{ label: "Dirección", category: "leadership" },
];

export function RolesHero() {
	return (
		<section className="bg-foreground text-background">
			<div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:py-28 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
				<div className="max-w-3xl">
					<h1 className="max-w-2xl text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance md:text-6xl">
						Roles del Observatorio
					</h1>
					<p className="text-background/70 mt-6 max-w-2xl text-lg leading-relaxed">
						Ocho roles activos, tres niveles de acceso y una ruta pública de ascenso. Esta página
						explica qué hace cada rol, qué puede consultar y cómo se obtiene acceso al sistema.
					</p>
					<Link
						href="#public"
						className="text-background hover:text-background/80 border-background/40 mt-8 inline-flex items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors"
					>
						Explorar los roles
						<ArrowRight className="size-4" aria-hidden="true" />
					</Link>
				</div>

				<div className="border-background/20 bg-background/5 border p-5 md:p-6">
					<h2 className="text-background/60 text-xs font-bold tracking-[0.16em] uppercase">
						Mapa de acceso
					</h2>
					<div className="mt-4">
						{ACCESS_LEVELS.map((level) => {
							const roles = getRolesByCategory(level.category);

							return (
								<div
									key={level.category}
									className="border-background/15 flex flex-col gap-3 border-t py-4 first:border-t-0 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
								>
									<div>
										<p className="text-background text-sm font-semibold">{level.label}</p>
										<p className="text-background/55 mt-1 text-xs">
											{roles.length} {roles.length === 1 ? "rol" : "roles"}
										</p>
									</div>
									<div className="flex flex-wrap gap-2">
										{roles.map((role) => (
											<span
												key={role.code}
												className="border-background/20 text-background/80 border px-2 py-1 font-mono text-[0.7rem] tracking-[0.12em]"
											>
												{role.code}
											</span>
										))}
									</div>
								</div>
							);
						})}
					</div>
					<p className="text-background/55 mt-5 text-xs leading-relaxed">
						{SYSTEM_ROLES.length} roles documentados. Los roles internos se asignan
						institucionalmente; solo Investigador Externo se solicita desde una cuenta pública.
					</p>
				</div>
			</div>
		</section>
	);
}
