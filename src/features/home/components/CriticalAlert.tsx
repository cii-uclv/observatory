import Link from "next/link";

import { ArrowRight } from "lucide-react";

export const CriticalAlert = () => {
	return (
		<section className="border-border bg-surface-1 border-b">
			<div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3 sm:items-center">
					<span className="mt-1 inline-flex items-center gap-2 sm:mt-0" aria-hidden="true">
						<span className="bg-warning inline-block h-2 w-2 rounded-full motion-safe:animate-pulse" />
					</span>
					<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
						<p className="text-warning font-mono text-[0.66rem] tracking-[0.16em] uppercase">
							Estado del SEN
						</p>
						<p className="text-muted-foreground text-sm">
							Monitoreo activo: no se reportan incidencias críticas en este momento.
						</p>
					</div>
				</div>
				<Link
					href="/"
					className="text-primary hover:text-foreground inline-flex items-center gap-2 font-mono text-[0.66rem] tracking-[0.12em] uppercase transition-colors"
				>
					Ver panel
					<ArrowRight className="size-3.5" aria-hidden="true" />
				</Link>
			</div>
		</section>
	);
};
