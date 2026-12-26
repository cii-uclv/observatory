import Link from "next/link";

import { FOOTER_INFO, NAVIGATION_FOOTER } from "@/const";

import Logo from "./Logo";

function FooterTitle({ title, index }: { title: string; index: string }) {
	return (
		<div className="mb-5 flex items-center gap-3">
			<span className="text-primary font-mono text-[0.62rem] tracking-[0.16em]">{index}</span>
			<h3 className="text-foreground font-mono text-[0.68rem] font-medium tracking-[0.16em] uppercase">
				{title}
			</h3>
		</div>
	);
}

export function Footer() {
	return (
		<footer className="border-border bg-surface-dark border-t">
			<div className="mx-auto max-w-7xl px-6 py-14">
				<div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-10 md:grid-cols-2 xl:grid-cols-[1.1fr_0.7fr_0.9fr]">
					<section aria-label="Información institucional" className="flex flex-col gap-5">
						<Logo tone="inverse" />
						<p className="max-w-sm text-sm leading-relaxed text-neutral-400">
							{FOOTER_INFO.description}
						</p>
						<div className="flex items-center gap-2">
							{FOOTER_INFO.shared_link.map((link) => (
								<a
									key={link.href}
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
									className="hover:border-primary/50 inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-neutral-400 transition-colors hover:text-white"
								>
									<link.icon size={16} aria-hidden="true" />
									<span className="sr-only">Enlace externo</span>
								</a>
							))}
						</div>
					</section>

					<nav aria-label="Navegación del sitio">
						<FooterTitle title="Plataforma" index="01" />
						<ul className="space-y-2.5">
							{NAVIGATION_FOOTER.map((item) => (
								<li key={item.href}>
									<Link
										href={item.href}
										className="text-sm text-neutral-400 transition-colors hover:text-white"
									>
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<section aria-label="Información de contacto">
						<FooterTitle title={FOOTER_INFO.contact_title} index="02" />
						<address className="flex flex-col gap-4 not-italic">
							{FOOTER_INFO.contact_items.map((item) => (
								<div key={item.text} className="flex gap-3">
									<span className="border-primary/30 bg-primary/10 text-primary mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border">
										<item.icon size={14} aria-hidden="true" />
									</span>
									<p className="text-sm leading-relaxed text-neutral-400">{item.text}</p>
								</div>
							))}
						</address>
					</section>
				</div>

				<div className="flex flex-col gap-4 pt-6 md:flex-row md:items-center md:justify-between">
					<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
						<span className="inline-flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.14em] text-neutral-500 uppercase">
							<span
								className="bg-primary inline-block h-1.5 w-1.5 rounded-full"
								aria-hidden="true"
							/>
							Sistema en línea
						</span>
						<p className="font-mono text-[0.62rem] tracking-[0.08em] text-neutral-500 uppercase">
							{FOOTER_INFO.copyrigtht_text}
						</p>
					</div>
				</div>
			</div>
		</footer>
	);
}
