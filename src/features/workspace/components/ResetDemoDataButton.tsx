"use client";

import { useState } from "react";

import { RotateCcw } from "lucide-react";

import {
	Button,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui";
import { resetDemoData } from "@/lib/mock";

interface ResetDemoDataButtonProps {
	onReset?: () => void;
}

/**
 * "Restablecer datos de prueba" with confirmation. Restores the deterministic
 * seed and keeps the current session and effective role (UI context).
 */
export function ResetDemoDataButton({ onReset }: ResetDemoDataButtonProps) {
	const [open, setOpen] = useState(false);
	const [resetting, setResetting] = useState(false);

	async function handleReset() {
		setResetting(true);
		try {
			await resetDemoData();
			onReset?.();
			setOpen(false);
		} finally {
			setResetting(false);
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="w-full justify-start gap-2 text-xs"
				>
					<RotateCcw className="size-4" aria-hidden="true" />
					Restablecer datos de prueba
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>¿Restablecer los datos de prueba?</DialogTitle>
					<DialogDescription>
						Se borrarán las entidades creadas durante la demostración y se restaurará la semilla
						determinista. Tu sesión y el rol activo se conservan.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className="mt-6 gap-2">
					<Button type="button" variant="outline" onClick={() => setOpen(false)}>
						Cancelar
					</Button>
					<Button
						type="button"
						variant="destructive"
						loading={resetting}
						onClick={() => void handleReset()}
					>
						Sí, restablecer
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
