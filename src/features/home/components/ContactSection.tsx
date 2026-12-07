"use client";

import Link from "next/link";

import { Globe, Mail, MapPin, Phone, Send, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const ContactSection = () => {
	return (
		<section className="bg-background py-20" id="contacto">
			<div className="mx-auto max-w-7xl px-6">
				<div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
					<div>
						<p className="section-index">03 / Contacto</p>
						<h2 className="font-display text-foreground mt-5 text-3xl font-bold tracking-[-0.03em] md:text-4xl">
							Contacte con nosotros
						</h2>
						<p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">
							Utilice el siguiente formulario para enviarnos sus consultas técnicas, solicitudes de
							información o reportes institucionales.
						</p>

						<form
							className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
							onSubmit={(e) => e.preventDefault()}
						>
							<div className="flex flex-col gap-2">
								<label
									className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase"
									htmlFor="fullName"
								>
									Nombre completo
								</label>
								<Input id="fullName" placeholder="Ej. Juan Pérez García" type="text" />
							</div>
							<div className="flex flex-col gap-2">
								<label
									className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase"
									htmlFor="email"
								>
									Correo institucional
								</label>
								<Input id="email" placeholder="usuario@dominio.cu" type="email" />
							</div>
							<div className="flex flex-col gap-2 md:col-span-2">
								<label
									className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase"
									htmlFor="subject"
								>
									Asunto
								</label>
								<Input id="subject" placeholder="Motivo de su mensaje" type="text" />
							</div>
							<div className="flex flex-col gap-2 md:col-span-2">
								<label
									className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase"
									htmlFor="message"
								>
									Mensaje
								</label>
								<Textarea
									id="message"
									className="min-h-[160px] resize-y"
									placeholder="Escriba aquí los detalles de su consulta..."
								/>
							</div>
							<div className="md:col-span-2">
								<Button type="submit" className="w-full md:w-auto">
									<Send className="size-4" aria-hidden="true" />
									Enviar mensaje
								</Button>
							</div>
						</form>
					</div>

					<div className="border-border bg-surface-1 rounded-lg border p-6 sm:p-8">
						<p className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.16em] uppercase">
							Información de contacto
						</p>
						<div className="mt-8 flex flex-col gap-6">
							<div className="border-border flex gap-4 border-b pb-6">
								<span className="border-primary/30 bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-md border">
									<MapPin className="size-4" aria-hidden="true" />
								</span>
								<div>
									<h3 className="text-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase">
										Dirección física
									</h3>
									<p className="text-muted-foreground mt-2 text-sm leading-relaxed">
										Avenida Salvador Allende No. 666, Plaza de la Revolución, La Habana, Cuba.
									</p>
								</div>
							</div>
							<div className="border-border flex gap-4 border-b pb-6">
								<span className="border-primary/30 bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-md border">
									<Phone className="size-4" aria-hidden="true" />
								</span>
								<div>
									<h3 className="text-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase">
										Atención telefónica
									</h3>
									<p className="text-muted-foreground mt-2 text-sm leading-relaxed">
										(+53) 7 877 5000
										<br />
										Lunes - Viernes: 8:00 AM - 4:30 PM
									</p>
								</div>
							</div>
							<div className="flex gap-4">
								<span className="border-primary/30 bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-md border">
									<Mail className="size-4" aria-hidden="true" />
								</span>
								<div>
									<h3 className="text-foreground font-mono text-[0.66rem] tracking-[0.14em] uppercase">
										Canales digitales
									</h3>
									<p className="text-muted-foreground mt-2 text-sm leading-relaxed">
										contacto@ocem.minem.gob.cu
									</p>
									<div className="mt-4 flex gap-2">
										{[
											{ href: "https://www.minem.gob.cu", icon: Globe, label: "Sitio web" },
											{ href: "mailto:contacto@ocem.minem.gob.cu", icon: Mail, label: "Correo" },
											{
												href: "https://www.minem.gob.cu/compartir",
												icon: Share2,
												label: "Compartir",
											},
										].map((item) => (
											<Link
												key={item.label}
												href={item.href}
												aria-label={item.label}
												className="border-border text-muted-foreground hover:border-primary/50 hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors"
											>
												<item.icon className="size-4" aria-hidden="true" />
											</Link>
										))}
									</div>
								</div>
							</div>
						</div>
						<div className="border-primary/20 bg-primary/5 mt-8 border-l-2 px-4 py-3">
							<p className="text-muted-foreground text-sm leading-relaxed">
								Comprometidos con la transparencia y el acceso a la información estratégica del
								sector energético cubano.
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
