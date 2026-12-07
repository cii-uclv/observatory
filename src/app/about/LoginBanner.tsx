import Link from "next/link";

import { ArrowRight } from "lucide-react";

export default function LoginBanner() {
	return (
		<section className="bg-background border-border border-b">
			<div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<p className="text-muted-foreground font-mono text-[0.66rem] tracking-[0.16em] uppercase">
						Acceso
					</p>
					<p className="text-foreground mt-2 text-sm font-medium">
						¿Ya formas parte del Observatorio?
					</p>
				</div>
				<Link
					className="border-primary/40 bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-2 self-start rounded-md border px-4 py-2.5 text-sm font-medium transition-colors"
					href="/login"
				>
					Inicia sesión en nuestro observatorio
					<ArrowRight className="size-4" aria-hidden="true" />
				</Link>
			</div>
		</section>
	);
}
