const ACCESS_STEPS = [
	{
		title: "Acceso público",
		description:
			"Al registrarte obtienes el rol USR-P. Consultas informes abiertos y gestionas tus suscripciones.",
	},
	{
		title: "Acreditación externa",
		description:
			"Solicitas INV-E desde tu cuenta. Administración verifica la elegibilidad y Dirección aprueba la acreditación.",
	},
	{
		title: "Acceso institucional",
		description:
			"Los roles internos se asignan desde la institución. No se solicitan desde esta página.",
	},
] as const;

export function AccessNote() {
	return (
		<section id="acceso" aria-labelledby="como-obtener-acceso" className="scroll-mt-32">
			<div className="grid gap-8 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] lg:gap-14">
				<div>
					<h2
						id="como-obtener-acceso"
						className="font-heading text-foreground text-3xl font-bold tracking-tight md:text-4xl"
					>
						Cómo se obtiene acceso
					</h2>
					<p className="text-muted-foreground mt-4 max-w-md leading-relaxed">
						El Observatorio separa el acceso abierto de la acreditación externa y de los roles
						internos.
					</p>
				</div>

				<div>
					<ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
						{ACCESS_STEPS.map((step, index) => (
							<li key={step.title} className="border-border border-t pt-5">
								<span className="text-primary font-mono text-xs font-semibold tracking-[0.14em]">
									{String(index + 1).padStart(2, "0")}
								</span>
								<h3 className="font-heading text-foreground mt-3 text-base font-bold">
									{step.title}
								</h3>
								<p className="text-muted-foreground mt-2 text-sm leading-relaxed">
									{step.description}
								</p>
							</li>
						))}
					</ol>

					<div className="border-border bg-muted/40 mt-8 border p-5">
						<p className="text-muted-foreground text-sm leading-relaxed">
							La solicitud de Investigador Externo requiere identificar institución, área y motivo.
							La aprobación es explícita y puede revocarse si dejan de cumplirse las condiciones.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
