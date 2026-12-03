import { Check, Minus } from "lucide-react";

import { Badge } from "@/components/ui";
import { InvERequestCta } from "@/features/auth/components/InvERequestCta";
import { cn } from "@/lib/utils";

import type { RoleAccessLevel, SystemRole } from "../types";

const ACCESS_BADGE_VARIANT: Record<
	RoleAccessLevel,
	"default" | "secondary" | "outline" | "info" | "success"
> = {
	public: "success",
	external: "info",
	institutional: "outline",
	strategic: "secondary",
};

interface RoleCardProps {
	role: SystemRole;
}

export function RoleCard({ role }: RoleCardProps) {
	const Icon = role.icon;
	const titleId = `role-${role.code}-title`;

	return (
		<article
			aria-labelledby={titleId}
			className={cn(
				"border-border bg-card grid gap-6 border p-6 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] md:p-8",
				role.featured && "border-primary/40 bg-primary/5"
			)}
		>
			<div className="flex flex-col gap-4">
				<div className="flex items-start gap-4">
					<span
						className="text-primary bg-background flex size-12 shrink-0 items-center justify-center rounded-xl border"
						aria-hidden="true"
					>
						<Icon className="size-5" strokeWidth={1.8} />
					</span>
					<div>
						<p className="text-primary font-mono text-xs font-semibold tracking-[0.18em]">
							{role.code}
						</p>
						<h3 id={titleId} className="text-foreground mt-1 text-xl font-bold tracking-tight">
							{role.name}
						</h3>
					</div>
				</div>

				<p className="text-muted-foreground text-sm leading-relaxed">{role.summary}</p>

				<div className="flex flex-wrap gap-2">
					<Badge variant={ACCESS_BADGE_VARIANT[role.access]} size="sm">
						{role.accessLabel}
					</Badge>
					{role.requestable && (
						<Badge variant="outline" size="sm">
							Solicitable desde USR-P
						</Badge>
					)}
				</div>

				{role.requestable && <InvERequestCta />}
			</div>

			<div className="grid gap-5 sm:grid-cols-2">
				<div>
					<h4 className="text-foreground mb-3 text-xs font-bold tracking-[0.14em] uppercase">
						Puede hacer
					</h4>
					<ul className="space-y-2">
						{role.capabilities.map((capability) => (
							<li key={capability} className="flex gap-2 text-sm leading-relaxed">
								<Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
								<span className="text-muted-foreground">{capability}</span>
							</li>
						))}
					</ul>
				</div>

				<div>
					<h4 className="text-foreground mb-3 text-xs font-bold tracking-[0.14em] uppercase">
						Límites
					</h4>
					<ul className="space-y-2">
						{role.boundaries.map((boundary) => (
							<li key={boundary} className="flex gap-2 text-sm leading-relaxed">
								<Minus
									className="text-muted-foreground mt-0.5 size-4 shrink-0"
									aria-hidden="true"
								/>
								<span className="text-muted-foreground">{boundary}</span>
							</li>
						))}
					</ul>
				</div>
			</div>
		</article>
	);
}
