import Link from "next/link";

import { ArrowRight } from "lucide-react";

export default function RolesTeaser() {
	return (
		<section className="bg-foreground text-background">
			<div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
				<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
					<div className="max-w-2xl">
						<h2 className="font-heading text-3xl font-bold tracking-tight text-balance md:text-4xl">
							Quién hace qué en el Observatorio
						</h2>
						<p className="text-background/70 mt-4 leading-relaxed">
							Ocho roles, tres niveles de acceso y una ruta pública de ascenso. Consulta las
							responsabilidades, los límites y el flujo de trabajo de cada perfil.
						</p>
					</div>

					<Link
						href="/roles"
						className="bg-primary text-background hover:bg-primary/90 focus-visible:ring-background focus-visible:ring-offset-foreground inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
					>
						Conocer los roles
						<ArrowRight aria-hidden="true" className="size-4" />
					</Link>
				</div>
			</div>
		</section>
	);
}
