export default function Hero() {
	return (
		<section className="bg-background border-border relative overflow-hidden border-b">
			<div
				className="grid-surface pointer-events-none absolute inset-0 opacity-60"
				aria-hidden="true"
			/>
			<div className="relative mx-auto grid max-w-7xl gap-10 px-6 pt-28 pb-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:pt-32">
				<div>
					<p className="mono-label text-primary mb-6 flex items-center gap-3">
						<span className="bg-primary inline-block h-1.5 w-1.5 rounded-full" aria-hidden="true" />
						Institucional
					</p>
					<h1 className="font-display text-foreground max-w-4xl text-4xl leading-[0.95] font-bold tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">
						¿Quiénes <span className="text-primary">Somos?</span>
					</h1>
					<p className="text-muted-foreground mt-7 max-w-3xl text-base leading-relaxed sm:text-lg">
						El Observatorio Tecnológico del Ministerio de Energía y Minas (MINEM) es una plataforma
						dedicada a monitorear, analizar y divulgar las innovaciones tecnológicas en los sectores
						de minería y energía en Cuba. Nuestro objetivo es proporcionar a investigadores,
						profesionales del sector y entidades gubernamentales acceso a información actualizada
						sobre los avances más relevantes en estas áreas.
					</p>
				</div>
				<div className="border-border bg-surface-1 rounded-lg border p-6">
					<p className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.16em] uppercase">
						Ficha institucional
					</p>
					<dl className="mt-5 space-y-4">
						<div className="border-border border-b pb-4">
							<dt className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.12em] uppercase">
								Entidad
							</dt>
							<dd className="text-foreground mt-2 text-sm leading-relaxed">
								Observatorio Cubano de Energía y Minas
							</dd>
						</div>
						<div className="border-border border-b pb-4">
							<dt className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.12em] uppercase">
								Ámbito
							</dt>
							<dd className="text-foreground mt-2 text-sm leading-relaxed">
								Minería y energía · Cuba
							</dd>
						</div>
						<div>
							<dt className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.12em] uppercase">
								Función
							</dt>
							<dd className="text-foreground mt-2 text-sm leading-relaxed">
								Monitoreo, análisis y divulgación tecnológica
							</dd>
						</div>
					</dl>
				</div>
			</div>
		</section>
	);
}
