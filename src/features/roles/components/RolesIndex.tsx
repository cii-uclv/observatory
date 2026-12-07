import Link from "next/link";

const SECTIONS = [
	{ href: "#public", label: "Público" },
	{ href: "#institutional", label: "Institucional" },
	{ href: "#leadership", label: "Dirección" },
	{ href: "#capacidades", label: "Capacidades" },
	{ href: "#flujo", label: "Flujo de trabajo" },
	{ href: "#acceso", label: "Acceso" },
] as const;

export function RolesIndex() {
	return (
		<nav
			aria-label="Secciones de la página de roles"
			className="border-border bg-background/92 sticky top-16 z-30 border-b backdrop-blur-md"
		>
			<div className="mx-auto flex max-w-7xl gap-5 overflow-x-auto px-6 py-3">
				{SECTIONS.map((section, index) => (
					<Link
						key={section.href}
						href={section.href}
						className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:rounded-sm focus-visible:ring-2 focus-visible:outline-none"
					>
						<span className="text-primary font-mono text-[0.62rem] tracking-[0.1em]">
							{String(index + 1).padStart(2, "0")}
						</span>
						{section.label}
					</Link>
				))}
			</div>
		</nav>
	);
}
