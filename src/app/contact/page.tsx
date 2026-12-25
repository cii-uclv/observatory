import { ContactSection } from "@/features/home/components/ContactSection";

export default function ContactPage() {
	return (
		<main className="bg-background flex min-h-[70vh] flex-col">
			<section className="border-border bg-surface-1 border-b">
				<div className="grid-surface mx-auto max-w-7xl px-6 pt-28 pb-14">
					<p className="mono-label text-primary mb-5 flex items-center gap-3">
						<span className="bg-primary inline-block h-1.5 w-1.5 rounded-full" aria-hidden="true" />
						Contacto
					</p>
					<h1 className="font-display text-foreground max-w-3xl text-3xl font-bold tracking-[-0.03em] md:text-5xl">
						Estamos para ayudarte
					</h1>
					<p className="text-muted-foreground mt-5 max-w-2xl text-base leading-relaxed md:text-lg">
						Escríbenos para consultas técnicas, solicitudes de información o reportes
						institucionales. Nuestro equipo responde en horario laboral.
					</p>
				</div>
			</section>
			<ContactSection />
		</main>
	);
}
