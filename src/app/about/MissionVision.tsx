import { Eye, Target } from "lucide-react";

export default function MissionVision() {
	return (
		<section className="bg-surface-dark border-border border-b">
			<div className="mx-auto max-w-7xl px-6 py-20">
				<div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
					<div>
						<p className="text-primary font-mono text-[0.66rem] tracking-[0.16em] uppercase">
							Sobre nuestra misión
						</p>
						<h2 className="font-display mt-5 text-3xl font-bold tracking-[-0.03em] text-white md:text-4xl">
							Conocimiento técnico para decisiones estratégicas.
						</h2>
						<p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
							Facilitar el acceso a información tecnológica actualizada en los sectores de minería y
							energía, apoyando la toma de decisiones estratégicas y fomentando el desarrollo
							sostenible de Cuba. A través de la innovación y la investigación, aspiramos a ser una
							fuente confiable de conocimiento técnico y científico.
						</p>
					</div>

					<div className="grid gap-px border border-white/10 bg-white/10 md:grid-cols-2">
						<article className="bg-primary text-primary-foreground p-7">
							<div className="flex items-center gap-3">
								<Target className="size-5" aria-hidden="true" />
								<h3 className="font-mono text-[0.72rem] font-semibold tracking-[0.16em] uppercase">
									Misión
								</h3>
							</div>
							<p className="text-primary-foreground/90 mt-5 text-sm leading-relaxed">
								Facilitar el acceso a información actualizada sobre avances tecnológicos en minería
								y energía en Cuba.
							</p>
						</article>
						<article className="bg-[#1a1918] p-7">
							<div className="flex items-center gap-3">
								<span className="border-primary/30 bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-md border">
									<Eye className="size-4" aria-hidden="true" />
								</span>
								<h3 className="font-mono text-[0.72rem] font-semibold tracking-[0.16em] text-white uppercase">
									Visión
								</h3>
							</div>
							<p className="mt-5 text-sm leading-relaxed text-white/70">
								Ser un referente en la divulgación de innovaciones tecnológicas en minería y energía
								en el país.
							</p>
						</article>
					</div>
				</div>
			</div>
		</section>
	);
}
