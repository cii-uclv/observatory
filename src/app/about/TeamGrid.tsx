import { Activity, Gavel, Laptop, Map, Megaphone, Mountain, User, Wrench, Zap } from "lucide-react";

const teamMembers = [
	{
		name: "Ismarys Salgado Machin",
		position: "La Habana, Cuba",
		icon: User,
		description:
			"Especialista con amplia trayectoria en gestión de patentes, servicios de información, la gestión de la innovación y los procesos editoriales.",
	},
	{
		name: "Jose Manuel",
		position: "Ing. Eléctrico",
		icon: Zap,
		description:
			"Departamento de Energía. Especialista en redes de alta tensión y optimización energética.",
	},
	{
		name: "Alberto Moreno",
		position: "Ing. Minas",
		icon: Mountain,
		description:
			"Departamento de Minería. Experto en análisis geológico y sostenibilidad ambiental.",
	},
	{
		name: "Laura Hernández",
		position: "Geóloga Senior",
		icon: Map,
		description:
			"Especialista en cartografía geológica y evaluación de recursos minerales. Experta en sistemas de información geográfica.",
	},
	{
		name: "Carlos Rodríguez",
		position: "Analista de Datos",
		icon: Activity,
		description:
			"Encargado del análisis estadístico de la producción minera y energética. Experto en minería de datos y predicción.",
	},
	{
		name: "Elena García",
		position: "Comunicadora",
		icon: Megaphone,
		description:
			"Responsable de la divulgación científica y relaciones públicas. Gestión de contenidos y comunicación estratégica.",
	},
	{
		name: "Roberto Sánchez",
		position: "Ing. de Sistemas",
		icon: Laptop,
		description:
			"Especialista en ciberseguridad y arquitectura de software para infraestructuras críticas.",
	},
	{
		name: "Ana Torres",
		position: "Asesora Legal",
		icon: Gavel,
		description:
			"Experta en derecho minero y regulaciones energéticas internacionales y cumplimiento normativo.",
	},
	{
		name: "Miguel Ángel",
		position: "Gestor de Proyectos",
		icon: Wrench,
		description:
			"Certificado PMP con experiencia en coordinación de proyectos de exploración y explotación minera.",
	},
];

export default function TeamGrid() {
	return (
		<section className="bg-background border-border border-b py-20">
			<div className="mx-auto max-w-7xl px-6">
				<div className="border-border grid gap-6 border-b pb-10 md:grid-cols-[auto_1fr] md:items-end">
					<p className="section-index">04 / Equipo</p>
					<div>
						<h2 className="font-display text-foreground text-3xl font-bold tracking-[-0.03em] md:text-4xl">
							Equipo de trabajo
						</h2>
						<p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
							Especialistas que sostienen la operación técnica, analítica e institucional del
							Observatorio.
						</p>
					</div>
				</div>

				<div className="border-border bg-border mt-10 grid grid-cols-1 gap-px border md:grid-cols-2 xl:grid-cols-3">
					{teamMembers.map(({ name, position, icon: Icon, description }, index) => (
						<article key={name} className="bg-card p-6">
							<div className="flex items-start justify-between gap-4">
								<span className="section-index">{String(index + 1).padStart(2, "0")}</span>
								<span className="border-border bg-surface-1 text-primary flex h-10 w-10 items-center justify-center rounded-md border">
									<Icon className="size-4" aria-hidden="true" />
								</span>
							</div>
							<h3 className="text-foreground mt-8 text-lg font-semibold tracking-tight">{name}</h3>
							<p className="text-primary mt-2 font-mono text-[0.66rem] tracking-[0.12em] uppercase">
								{position}
							</p>
							<p className="text-muted-foreground mt-4 text-sm leading-relaxed">{description}</p>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
