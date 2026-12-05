"use client";

import { ShieldAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui";

interface ReadOnlyNoticeProps {
	message?: string;
}

export function ReadOnlyNotice({
	message = "Estás inspeccionando esta vista en modo solo lectura (SIS-O). Las acciones de creación, edición y revocación están deshabilitadas.",
}: ReadOnlyNoticeProps) {
	return (
		<Alert variant="warning" icon={<ShieldAlert className="size-4" />}>
			<AlertTitle>Modo solo lectura</AlertTitle>
			<AlertDescription>{message}</AlertDescription>
		</Alert>
	);
}
