import { Check, CircleDashed, Minus } from "lucide-react";

import { CAPABILITY_MATRIX } from "../const/capability-matrix";
import { SYSTEM_ROLES } from "../const/system-roles";
import type { CapabilityLevel } from "../types";

const LEVEL_LABELS: Record<CapabilityLevel, string> = {
	full: "Sí",
	partial: "Parcial",
	none: "No",
};

function LevelMark({ level }: { level: CapabilityLevel }) {
	if (level === "full") {
		return (
			<>
				<Check aria-hidden="true" className="text-primary h-4 w-4" />
				<span className="sr-only">{LEVEL_LABELS[level]}</span>
			</>
		);
	}
	if (level === "partial") {
		return (
			<>
				<CircleDashed aria-hidden="true" className="text-muted-foreground h-4 w-4" />
				<span className="sr-only">{LEVEL_LABELS[level]}</span>
			</>
		);
	}
	return (
		<>
			<Minus aria-hidden="true" className="text-muted-foreground/45 h-4 w-4" />
			<span className="sr-only">{LEVEL_LABELS[level]}</span>
		</>
	);
}

export function CapabilityMatrix() {
	return (
		<section
			id="capacidades"
			aria-labelledby="capacidades-title"
			className="border-border bg-background scroll-mt-32 border-t py-20 lg:py-28"
		>
			<div className="mx-auto max-w-7xl px-6">
				<div className="max-w-3xl">
					<p className="section-index">Comparativa</p>
					<h2
						id="capacidades-title"
						className="font-display text-foreground mt-4 text-3xl font-bold tracking-[-0.03em] text-balance md:text-4xl"
					>
						Quién puede hacer qué
					</h2>
					<p className="text-muted-foreground mt-4 leading-relaxed">
						Comparación directa de las capacidades principales. No sustituye el detalle de cada rol,
						pero permite ubicar responsabilidades de un vistazo.
					</p>
					<p className="text-muted-foreground mt-3 font-mono text-[0.66rem] tracking-[0.08em] uppercase md:hidden">
						Desliza horizontalmente para comparar todos los roles.
					</p>
				</div>

				<div className="border-border bg-card mt-10 overflow-x-auto rounded-lg border">
					<table className="w-full min-w-[860px] border-collapse text-left text-sm">
						<caption className="sr-only">Matriz de capacidades por rol del Observatorio.</caption>
						<thead>
							<tr className="border-border bg-surface-1 border-b">
								<th
									scope="col"
									className="text-muted-foreground p-4 font-mono text-[0.66rem] font-medium tracking-[0.12em] uppercase"
								>
									Capacidad
								</th>
								{SYSTEM_ROLES.map((role) => (
									<th
										key={role.code}
										scope="col"
										className="text-muted-foreground p-4 text-center font-mono text-[0.66rem] font-semibold tracking-[0.1em]"
									>
										{role.code}
										<span className="sr-only"> — {role.name}</span>
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{CAPABILITY_MATRIX.map((row) => (
								<tr key={row.capability} className="border-border border-b last:border-0">
									<th
										scope="row"
										className="bg-card text-foreground sticky left-0 z-10 p-4 font-medium"
									>
										{row.capability}
									</th>
									{SYSTEM_ROLES.map((role) => {
										const level = row.levels[role.code] ?? "none";
										return (
											<td key={role.code} className="p-4 text-center">
												<span className="inline-flex items-center justify-center">
													<LevelMark level={level} />
												</span>
											</td>
										);
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<div className="text-muted-foreground mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
					<span className="inline-flex items-center gap-2">
						<Check aria-hidden="true" className="text-primary h-4 w-4" />
						Capacidad completa
					</span>
					<span className="inline-flex items-center gap-2">
						<CircleDashed aria-hidden="true" className="h-4 w-4" />
						Participación parcial
					</span>
					<span className="inline-flex items-center gap-2">
						<Minus aria-hidden="true" className="h-4 w-4 opacity-45" />
						No corresponde
					</span>
				</div>
			</div>
		</section>
	);
}
