"use client";

import { useId, useState } from "react";

import { ArrowRight, Check, Clock, FlaskConical } from "lucide-react";

import { Button } from "@/components/ui";

import { useInvEInvitation } from "../hooks/useInvEInvitation";
import type { AuthSession } from "../types";

import { ExternalResearcherRequestDialog } from "./ExternalResearcherRequestDialog";

const BENEFITS = ["Proponer fuentes", "Solicitar informes", "Observar resultados"] as const;

interface ExternalResearcherInviteProps {
	session: AuthSession;
}

function formatRequestDate(timestamp: number | null): string {
	if (!timestamp) {
		return "fecha reciente";
	}

	return new Intl.DateTimeFormat("es-CU", {
		day: "2-digit",
		month: "long",
		year: "numeric",
	}).format(new Date(timestamp));
}

export function ExternalResearcherInvite({ session }: ExternalResearcherInviteProps) {
	const [dialogOpen, setDialogOpen] = useState(false);
	const { status, requestedAt, markRequested } = useInvEInvitation({ session });
	const titleId = useId();

	if (status === "loading" || status === "hidden") {
		return null;
	}

	if (status === "pending") {
		return (
			<div className="border-warning/30 bg-warning/5 mt-6 flex gap-3 border p-4">
				<Clock className="text-warning mt-0.5 size-5 shrink-0" aria-hidden="true" />
				<div>
					<p className="text-foreground text-sm font-semibold">Solicitud INV-E en revisión</p>
					<p className="text-muted-foreground mt-1 text-xs leading-relaxed">
						Enviada el {formatRequestDate(requestedAt)}. La revisión la realizan ADM-S y DIR-01.
					</p>
				</div>
			</div>
		);
	}

	if (status === "compact") {
		return (
			<div className="border-border bg-card mt-6 flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<FlaskConical className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
					<div>
						<p className="text-foreground text-sm font-semibold">
							¿Investigas fuera del Observatorio?
						</p>
						<p className="text-muted-foreground text-xs">
							Solicita la acreditación INV-E desde tu cuenta.
						</p>
					</div>
				</div>
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="self-start sm:self-auto"
					onClick={() => setDialogOpen(true)}
				>
					Solicitar acreditación
					<ArrowRight className="ml-2 size-4" aria-hidden="true" />
				</Button>
				<ExternalResearcherRequestDialog
					open={dialogOpen}
					onOpenChange={setDialogOpen}
					session={session}
					onSubmitted={markRequested}
				/>
			</div>
		);
	}

	return (
		<section
			aria-labelledby={titleId}
			className="border-primary/25 border-l-primary bg-primary/5 mt-6 border-y border-r border-l-4 p-5"
		>
			<div className="flex flex-col gap-5">
				<p className="text-primary font-mono text-[0.7rem] font-semibold tracking-[0.18em] uppercase">
					INV-E · Acreditación externa
				</p>

				<div className="flex items-start gap-4">
					<span
						className="bg-background text-primary border-primary/20 flex size-11 shrink-0 items-center justify-center rounded-full border"
						aria-hidden="true"
					>
						<FlaskConical className="size-5" strokeWidth={1.8} />
					</span>
					<div className="min-w-0">
						<h3
							id={titleId}
							className="font-display text-foreground text-xl leading-tight font-bold tracking-tight text-balance"
						>
							Tu cuenta pública puede convertirse en una cuenta de investigación
						</h3>
						<p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed text-pretty">
							Si trabajas con fuentes técnicas o científicas, la acreditación INV-E amplía lo que
							puedes hacer en el Observatorio.
						</p>
					</div>
				</div>

				<ul className="flex flex-wrap gap-x-5 gap-y-2">
					{BENEFITS.map((benefit) => (
						<li key={benefit} className="text-muted-foreground flex items-center gap-2 text-xs">
							<Check className="text-primary size-3.5 shrink-0" aria-hidden="true" />
							{benefit}
						</li>
					))}
				</ul>

				<div>
					<Button type="button" size="sm" onClick={() => setDialogOpen(true)}>
						Solicitar acreditación
						<ArrowRight className="ml-2 size-4" aria-hidden="true" />
					</Button>
				</div>
			</div>

			<ExternalResearcherRequestDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				session={session}
				onSubmitted={markRequested}
			/>
		</section>
	);
}
