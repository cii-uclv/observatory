import Link from "next/link";

import { ArrowRight } from "lucide-react";

export default function RolesTeaser() {
	return (
		<section className="bg-surface-dark border-border border-b">
			<div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:py-20">
				<div className="max-w-2xl">
					<p className="text-primary font-mono text-[0.66rem] tracking-[0.16em] uppercase">
						Roles del sistema
					</p>
					<h2 className="font-display mt-5 text-3xl font-bold tracking-[-0.03em] text-balance text-neutral-100 md:text-4xl">
						Quién hace qué en el Observatorio
					</h2>
					<p className="mt-4 leading-relaxed text-neutral-400">
						Ocho roles, tres niveles de acceso y una ruta pública de ascenso. Consulta las
						responsabilidades, los límites y el flujo de trabajo de cada perfil.
					</p>
				</div>
				<Link
					href="/roles"
					className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex items-center gap-2 rounded-md px-5 py-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
				>
					Conocer los roles
					<ArrowRight aria-hidden="true" className="size-4" />
				</Link>
			</div>
		</section>
	);
}
