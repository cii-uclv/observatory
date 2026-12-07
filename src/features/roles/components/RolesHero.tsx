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
		<section className="bg-background border-border border-b">
			<div className="grid-surface mx-auto grid max-w-7xl gap-10 px-6 pt-28 pb-16 md:py-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
				<div className="max-w-3xl">
					<p className="mono-label text-primary mb-6 flex items-center gap-3">
						<span className="bg-primary inline-block h-1.5 w-1.5 rounded-full" aria-hidden="true" />
						Acceso y responsabilidades
					</p>
					<h1 className="font-display text-foreground max-w-2xl text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-balance md:text-6xl">
						Roles del <span className="text-primary">Observatorio</span>
					</h1>
					<p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-relaxed">
						Ocho roles activos, tres niveles de acceso y una ruta pública de ascenso. Esta página
						explica qué hace cada rol, qué puede consultar y cómo se obtiene acceso al sistema.
					</p>
					<Link
						href="#public"
						className="text-primary hover:text-foreground border-primary/40 mt-8 inline-flex items-center gap-2 border-b pb-1 text-sm font-medium transition-colors"
					>
						Explorar los roles
						<ArrowRight className="size-4" aria-hidden="true" />
					</Link>
				</div>

				<div className="border-border bg-surface-1 rounded-lg border p-5 md:p-6">
					<div className="border-border flex items-center justify-between gap-4 border-b pb-4">
						<h2 className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.16em] uppercase">
							Mapa de acceso
						</h2>
						<span className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.1em]">
							{SYSTEM_ROLES.length} roles
						</span>
					</div>
					<div className="mt-2">
						{ACCESS_LEVELS.map((level) => {
							const roles = getRolesByCategory(level.category);
							return (
								<div
									key={level.category}
									className="border-border flex flex-col gap-3 border-t py-4 first:border-t-0 first:pt-2 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
								>
									<div>
										<p className="text-foreground text-sm font-medium">{level.label}</p>
										<p className="text-muted-foreground mt-1 font-mono text-[0.64rem] tracking-[0.08em] uppercase">
											{roles.length} {roles.length === 1 ? "rol" : "roles"}
										</p>
									</div>
									<div className="flex flex-wrap gap-2 sm:justify-end">
										{roles.map((role) => (
											<span
												key={role.code}
												className="border-border bg-background text-muted-foreground rounded border px-2 py-1 font-mono text-[0.66rem] tracking-[0.08em]"
											>
												{role.code}
											</span>
										))}
									</div>
								</div>
							);
						})}
					</div>
					<p className="text-muted-foreground border-border mt-5 border-t pt-4 text-xs leading-relaxed">
						Los roles internos se asignan institucionalmente; solo Investigador Externo se solicita
						desde una cuenta pública.
					</p>
				</div>
			</div>
		</section>
	);
}
