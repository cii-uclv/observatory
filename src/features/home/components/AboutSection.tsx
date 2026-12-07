import Link from "next/link";

import { ArrowRight } from "lucide-react";

const FACTS = [
	{ label: "Misión", value: "Visión integral del panorama minero-energético." },
	{ label: "Alcance", value: "Recopilación, análisis y difusión técnica." },
	{ label: "Respaldo", value: "Ministerio de Energía y Minas." },
];

export const AboutSection = () => {
	return (
		<section className="bg-background-alt border-border border-b py-20" id="quienes-somos">
			<div className="mx-auto max-w-7xl px-6">
				<div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
					<div>
						<p className="section-index">02 / Institucional</p>
						<h2 className="font-display text-foreground mt-5 text-3xl font-bold tracking-[-0.03em] md:text-5xl">
							¿Quiénes Somos?
						</h2>
					</div>

					<div className="border-primary/40 border-l pl-6">
						<p className="text-muted-foreground text-lg leading-relaxed">
							El{" "}
							<strong className="text-foreground font-semibold">
								Observatorio Cubano de Energía y Minas (OCEM)
							</strong>{" "}
							es el centro neurálgico para la recopilación, análisis y difusión de información
							técnica y estratégica.
						</p>
						<p className="text-muted-foreground mt-4 leading-relaxed">
							Nuestra misión es proveer una visión integral del panorama minero-energético de la
							nación, facilitando el monitoreo de recursos, la planificación prospectiva y el
							soporte científico-tecnológico al Ministerio de Energía y Minas.
						</p>
						<div className="mt-8 flex flex-wrap gap-3">
							<Link
								href="/about"
								className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium transition-colors"
							>
								Leer más
								<ArrowRight className="size-4" aria-hidden="true" />
							</Link>
							<Link
								href="/contact"
								className="border-border text-foreground hover:border-primary/50 hover:bg-accent inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium transition-colors"
							>
								Contactar
							</Link>
						</div>
					</div>
				</div>

				<dl className="border-border bg-border mt-14 grid gap-px border md:grid-cols-3">
					{FACTS.map((fact, index) => (
						<div key={fact.label} className="bg-card p-6">
							<dt className="flex items-center gap-3">
								<span className="section-index">{String(index + 1).padStart(2, "0")}</span>
								<span className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase">
									{fact.label}
								</span>
							</dt>
							<dd className="text-foreground mt-4 text-sm leading-relaxed">{fact.value}</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
};
