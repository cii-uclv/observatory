"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, CircleAlert, Send } from "lucide-react";

import {
	Alert,
	AlertDescription,
	AlertTitle,
	Button,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Input,
	Label,
	Select,
	SelectItem,
	Textarea,
} from "@/components/ui";

import { INV_E_REQUESTS_DEMO } from "../const/inv-e";
import { type InvERequestInput, invERequestSchema } from "../schemas/inv-e";
import type { AuthSession } from "../types";

const DEFAULT_VALUES: InvERequestInput = {
	institution: "",
	academicDegree: "",
	interestArea: "",
	motivation: "",
	truthfulness: false,
};

const ACADEMIC_DEGREES = ["Licenciatura", "Máster", "Doctorado", "Investigador/a", "Otro"] as const;

const INTEREST_AREAS = [
	"Energía",
	"Minería",
	"Transición energética",
	"Política científica",
	"Otra",
] as const;

type SubmitStatus = "idle" | "submitting" | "success" | "unavailable";

interface ExternalResearcherRequestDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	session: AuthSession;
	onSubmitted?: () => void;
}

function getDisplayName(session: AuthSession): string {
	const fullName = [session.user.first_name, session.user.last_name]
		.filter(Boolean)
		.join(" ")
		.trim();

	return fullName || session.user.username;
}

export function ExternalResearcherRequestDialog({
	open,
	onOpenChange,
	session,
	onSubmitted,
}: ExternalResearcherRequestDialogProps) {
	const [status, setStatus] = useState<SubmitStatus>("idle");
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<InvERequestInput>({
		resolver: zodResolver(invERequestSchema),
		defaultValues: DEFAULT_VALUES,
	});

	const onSubmit = async (_data: InvERequestInput) => {
		if (!INV_E_REQUESTS_DEMO) {
			setStatus("unavailable");
			return;
		}

		setStatus("submitting");
		await new Promise((resolve) => setTimeout(resolve, 700));
		setStatus("success");
	};

	function handleOpenChange(nextOpen: boolean) {
		if (!nextOpen) {
			if (status === "success") {
				onSubmitted?.();
			}

			setStatus("idle");
			reset(DEFAULT_VALUES);
		}

		onOpenChange(nextOpen);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
				<DialogHeader>
					<p className="text-primary font-mono text-[0.7rem] font-semibold tracking-[0.18em] uppercase">
						Acreditación externa · INV-E
					</p>
					<DialogTitle className="font-display text-2xl tracking-tight">
						Solicitar acreditación INV-E
					</DialogTitle>
					<DialogDescription>
						Completa tus datos para que podamos revisar tu perfil de investigador externo.
					</DialogDescription>
				</DialogHeader>

				{status === "success" ? (
					<div
						className="flex flex-col items-center gap-5 py-8 text-center"
						role="status"
						aria-live="polite"
					>
						<span
							className="bg-success/10 text-success flex size-14 items-center justify-center rounded-full"
							aria-hidden="true"
						>
							<CheckCircle2 className="size-7" />
						</span>
						<div>
							<h3 className="font-display text-foreground text-xl font-bold tracking-tight">
								Solicitud registrada
							</h3>
							<p className="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">
								Tu solicitud quedó en revisión. Administración verificará la información y Dirección
								aprobará la acreditación.
							</p>
						</div>
						<Button type="button" onClick={() => handleOpenChange(false)}>
							Cerrar
						</Button>
					</div>
				) : (
					<form
						className="mt-6 flex flex-col gap-5"
						onSubmit={handleSubmit(onSubmit)}
						noValidate
						aria-label="Formulario de solicitud de acreditación INV-E"
					>
						<div className="border-border bg-background-alt/60 border p-4">
							<p className="text-muted-foreground text-[0.7rem] font-semibold tracking-[0.14em] uppercase">
								Solicitante
							</p>
							<p className="text-foreground mt-1 text-sm font-semibold">
								{getDisplayName(session)}
							</p>
							<p className="text-muted-foreground text-xs">{session.user.email}</p>
						</div>

						{status === "unavailable" && (
							<Alert variant="info" icon={<CircleAlert className="size-4" />}>
								<AlertTitle>Trámite en preparación</AlertTitle>
								<AlertDescription>
									La solicitud estará disponible próximamente. Tu interés quedó registrado en esta
									vista.
								</AlertDescription>
							</Alert>
						)}

						<div className="flex flex-col gap-2">
							<Label htmlFor="inv-e-institution">Institución</Label>
							<Input
								id="inv-e-institution"
								placeholder="Universidad, centro de investigación u organismo"
								aria-invalid={Boolean(errors.institution)}
								aria-describedby={errors.institution ? "inv-e-institution-error" : undefined}
								{...register("institution")}
							/>
							{errors.institution && (
								<p id="inv-e-institution-error" className="text-destructive text-xs">
									{errors.institution.message}
								</p>
							)}
						</div>

						<div className="grid gap-5 sm:grid-cols-2">
							<div className="flex flex-col gap-2">
								<Label htmlFor="inv-e-academic-degree">Grado académico</Label>
								<Select
									id="inv-e-academic-degree"
									aria-invalid={Boolean(errors.academicDegree)}
									aria-describedby={
										errors.academicDegree ? "inv-e-academic-degree-error" : undefined
									}
									{...register("academicDegree")}
								>
									<SelectItem value="">Selecciona una opción</SelectItem>
									{ACADEMIC_DEGREES.map((degree) => (
										<SelectItem key={degree} value={degree}>
											{degree}
										</SelectItem>
									))}
								</Select>
								{errors.academicDegree && (
									<p id="inv-e-academic-degree-error" className="text-destructive text-xs">
										{errors.academicDegree.message}
									</p>
								)}
							</div>

							<div className="flex flex-col gap-2">
								<Label htmlFor="inv-e-interest-area">Área de interés</Label>
								<Select
									id="inv-e-interest-area"
									aria-invalid={Boolean(errors.interestArea)}
									aria-describedby={errors.interestArea ? "inv-e-interest-area-error" : undefined}
									{...register("interestArea")}
								>
									<SelectItem value="">Selecciona una opción</SelectItem>
									{INTEREST_AREAS.map((area) => (
										<SelectItem key={area} value={area}>
											{area}
										</SelectItem>
									))}
								</Select>
								{errors.interestArea && (
									<p id="inv-e-interest-area-error" className="text-destructive text-xs">
										{errors.interestArea.message}
									</p>
								)}
							</div>
						</div>

						<div className="flex flex-col gap-2">
							<Label htmlFor="inv-e-motivation">Motivación</Label>
							<Textarea
								id="inv-e-motivation"
								rows={4}
								placeholder="¿Qué fuentes o líneas de investigación te interesa seguir?"
								aria-invalid={Boolean(errors.motivation)}
								aria-describedby={errors.motivation ? "inv-e-motivation-error" : undefined}
								{...register("motivation")}
							/>
							{errors.motivation && (
								<p id="inv-e-motivation-error" className="text-destructive text-xs">
									{errors.motivation.message}
								</p>
							)}
						</div>

						<div className="flex items-start gap-3">
							<input
								id="inv-e-truthfulness"
								type="checkbox"
								className="border-input text-primary focus-visible:ring-ring mt-0.5 size-4 rounded border focus-visible:ring-2 focus-visible:outline-none"
								aria-invalid={Boolean(errors.truthfulness)}
								aria-describedby={errors.truthfulness ? "inv-e-truthfulness-error" : undefined}
								{...register("truthfulness")}
							/>
							<div>
								<Label htmlFor="inv-e-truthfulness" className="font-normal">
									Declaro que la información proporcionada es veraz.
								</Label>
								{errors.truthfulness && (
									<p id="inv-e-truthfulness-error" className="text-destructive mt-1 text-xs">
										{errors.truthfulness.message}
									</p>
								)}
							</div>
						</div>

						<DialogFooter className="mt-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => handleOpenChange(false)}
								disabled={status === "submitting"}
							>
								Cancelar
							</Button>
							<Button
								type="submit"
								disabled={status === "submitting"}
								aria-busy={status === "submitting"}
							>
								{status === "submitting" ? "Enviando..." : "Enviar solicitud"}
								{status !== "submitting" && <Send className="ml-2 size-4" aria-hidden="true" />}
							</Button>
						</DialogFooter>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}
