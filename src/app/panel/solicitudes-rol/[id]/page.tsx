"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";

import { SolicitudRolDetailView } from "@/features/solicitudes-rol";

import { useSolicitudRolActor } from "../../use-solicitud-rol-actor";

function SolicitudRolDetailContent() {
	const params = useParams<{ id: string }>();
	const solicitudId = decodeURIComponent(params.id ?? "");
	const { actor, isReadOnly } = useSolicitudRolActor();

	return <SolicitudRolDetailView actor={actor} solicitudId={solicitudId} isReadOnly={isReadOnly} />;
}

export default function SolicitudRolDetailPage() {
	return (
		<Suspense fallback={null}>
			<SolicitudRolDetailContent />
		</Suspense>
	);
}
