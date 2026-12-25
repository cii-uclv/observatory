import { Search } from "lucide-react";

const STATUS = [
	{ label: "SEN", value: "Monitoreo activo", tone: "text-success" },
	{ label: "Fuentes", value: "Registro en línea", tone: "text-data" },
	{ label: "Cobertura", value: "Nacional", tone: "text-foreground" },
];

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

					<div className="mt-10 max-w-xl">
						<label
							htmlFor="hero-search"
							className="text-muted-foreground mb-2 block font-mono text-[0.66rem] tracking-[0.16em] uppercase"
						>
							Buscador inteligente
						</label>
						<div className="group relative">
							<Search
								className="text-muted-foreground group-focus-within:text-primary absolute top-1/2 left-4 size-4 -translate-y-1/2 transition-colors"
								aria-hidden="true"
							/>
							<input
								id="hero-search"
								type="search"
								className="border-input bg-surface-1 text-foreground placeholder:text-muted-foreground/80 focus:border-primary/60 focus:ring-ring/25 h-12 w-full rounded-md border pr-4 pl-11 text-sm transition-[border-color,box-shadow] outline-none focus:ring-2"
								placeholder="Recursos, indicadores, boletines..."
							/>
						</div>
					</div>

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

				<div className="data-panel rounded-lg p-5 sm:p-6">
					<div className="border-border flex items-center justify-between gap-4 border-b pb-4">
						<div>
							<p className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.16em] uppercase">
								Estado del sistema
							</p>
							<p className="text-foreground mt-2 text-sm font-medium">Panel de observación</p>
						</div>
						<span className="border-primary/30 bg-primary/10 text-primary inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[0.62rem] tracking-[0.12em] uppercase">
							<span
								className="bg-primary inline-block h-1.5 w-1.5 rounded-full motion-safe:animate-pulse"
								aria-hidden="true"
							/>
							En vivo
						</span>
					</div>

					<dl className="bg-border mt-4 grid gap-px">
						{STATUS.map((item) => (
							<div key={item.label} className="bg-card grid grid-cols-[5.5rem_1fr] gap-4 px-4 py-3">
								<dt className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.12em] uppercase">
									{item.label}
								</dt>
								<dd className={`text-sm font-medium ${item.tone}`}>{item.value}</dd>
							</div>
						))}
					</dl>

					<div className="border-border mt-4 border-t pt-4">
						<p className="text-muted-foreground font-mono text-[0.62rem] tracking-[0.14em] uppercase">
							Fuente
						</p>
						<p className="text-foreground mt-2 text-sm leading-relaxed">
							Observatorio Cubano de Energía y Minas · MINEM
						</p>
					</div>
				</div>
			</div>
		</section>
	);
};
