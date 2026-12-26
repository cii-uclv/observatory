export const Hero = () => {
	return (
		<section className="bg-background border-border relative min-h-screen overflow-hidden border-b">
			<div
				className="grid-surface pointer-events-none absolute inset-0 opacity-70"
				aria-hidden="true"
			/>
			<div
				className="bg-primary/60 pointer-events-none absolute inset-x-0 top-0 h-px"
				aria-hidden="true"
			/>
			<div className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl gap-10 px-6 pt-28 pb-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:pt-32">
				<div className="max-w-3xl">
					<p className="mono-label text-primary mb-6 flex items-center gap-3">
						<span className="bg-primary inline-block h-1.5 w-1.5 rounded-full" aria-hidden="true" />
						Hub Central de Datos
					</p>
					<h1 className="font-display text-foreground text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-balance sm:text-5xl lg:text-7xl">
						Observatorio Cubano de
						<span className="text-primary block">Energía y Minas</span>
					</h1>
					<p className="text-muted-foreground mt-7 max-w-2xl text-base leading-relaxed sm:text-lg">
						Plataforma estratégica para la soberanía energética y el desarrollo minero sostenible.
						Información en tiempo real para la toma de decisiones.
					</p>

					<div className="border-border mt-10 flex flex-wrap items-center gap-6 border-t pt-6">
						<div>
							<p className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.14em] uppercase">
								OCEM
							</p>
							<p className="text-foreground mt-1 text-sm font-medium">
								Ministerio de Energía y Minas
							</p>
						</div>
						<span className="bg-border hidden h-8 w-px sm:block" aria-hidden="true" />
						<div>
							<p className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.14em] uppercase">
								Acceso
							</p>
							<p className="text-foreground mt-1 text-sm font-medium">
								Datos públicos y módulos por rol
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
