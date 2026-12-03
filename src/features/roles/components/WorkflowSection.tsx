import { RotateCcw, Scale, ShieldCheck } from "lucide-react";

const STEPS = [
	{
		code: "INV-E",
		title: "Propone una fuente",
		description: "Aporta una URL o referencia externa y explica por qué es relevante.",
	},
	{
		code: "GES-I",
		title: "Valida el acceso",
		description: "Comprueba disponibilidad técnica, metadatos y pertinencia temática.",
	},
	{
		code: "ANA-S",
		title: "Produce el análisis",
		description: "Integra los datos y prepara tableros, modelos o un borrador de informe.",
	},
	{
		code: "COM-01",
		title: "Revisa y publica",
		description: "Contrasta el rigor científico y coordina la publicación del resultado.",
	},
	{
		code: "INV-E",
		title: "Recibe y observa",
		description: "Consulta el informe y registra observaciones para la siguiente iteración.",
	},
] as const;

const PARALLEL_ROLES = [
	{
		code: "ESP-T",
		text: "Detecta tendencias temáticas y coordina grupos de expertos.",
	},
	{
		code: "DIR-01",
		text: "Arbitra conflictos de pertinencia y autoriza publicaciones externas.",
	},
	{
		code: "ADM-S",
		text: "Administra usuarios, permisos y reglas de acceso.",
	},
] as const;

const GUARANTEES = [
	{
		icon: ShieldCheck,
		title: "Trazabilidad",
		description: "Cada paso deja registro de quién actuó y con qué criterio.",
	},
	{
		icon: RotateCcw,
		title: "Rechazo corregible",
		description: "Una fuente rechazada conserva el motivo y puede volver a evaluarse.",
	},
	{
		icon: Scale,
		title: "Conciliación",
		description: "Los desacuerdos de pertinencia escalan a Dirección.",
	},
] as const;

export function WorkflowSection() {
	return (
		<section
			id="flujo"
			aria-labelledby="flujo-title"
			className="border-border bg-background-alt scroll-mt-32 border-t py-20 lg:py-28"
		>
			<div className="mx-auto max-w-7xl px-6">
				<div className="max-w-3xl">
					<h2
						id="flujo-title"
						className="font-heading text-foreground text-3xl font-bold tracking-tight text-balance md:text-4xl"
					>
						Del dato a la decisión
					</h2>
					<p className="text-muted-foreground mt-4 leading-relaxed text-pretty">
						La ruta principal conecta a quien aporta una fuente con quien la valida, la analiza y la
						convierte en información pública. Cada rol interviene en un paso distinto.
					</p>
				</div>

				<ol className="mt-12 grid gap-8 md:grid-cols-5 md:gap-4">
					{STEPS.map((step, index) => (
						<li key={step.title} className="border-border border-t pt-6">
							<div className="flex items-center gap-3">
								<span className="border-primary/20 bg-primary/5 text-primary flex h-9 w-9 items-center justify-center rounded-full border font-mono text-sm font-semibold">
									{index + 1}
								</span>
								<span className="text-primary font-mono text-[11px] font-semibold tracking-wider uppercase">
									{step.code}
								</span>
							</div>
							<h3 className="font-heading text-foreground mt-4 text-lg font-semibold">
								{step.title}
							</h3>
							<p className="text-muted-foreground mt-2 text-sm leading-relaxed">
								{step.description}
							</p>
						</li>
					))}
				</ol>

				<div className="border-border mt-16 border-t pt-8">
					<h3 className="font-heading text-foreground text-lg font-semibold">En paralelo</h3>
					<div className="mt-5 grid gap-5 md:grid-cols-3">
						{PARALLEL_ROLES.map((role) => (
							<div key={role.code} className="flex gap-3">
								<span className="text-primary font-mono text-[11px] font-semibold tracking-wider uppercase">
									{role.code}
								</span>
								<p className="text-muted-foreground text-sm leading-relaxed">{role.text}</p>
							</div>
						))}
					</div>
				</div>

				<div className="border-border mt-16 grid gap-6 border-t pt-8 md:grid-cols-3">
					{GUARANTEES.map((guarantee) => {
						const Icon = guarantee.icon;

						return (
							<div key={guarantee.title} className="flex gap-4">
								<Icon aria-hidden="true" className="text-primary mt-0.5 h-5 w-5 shrink-0" />
								<div>
									<h3 className="font-heading text-foreground text-base font-semibold">
										{guarantee.title}
									</h3>
									<p className="text-muted-foreground mt-1 text-sm leading-relaxed">
										{guarantee.description}
									</p>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
