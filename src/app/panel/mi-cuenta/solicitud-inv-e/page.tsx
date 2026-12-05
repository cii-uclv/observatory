"use client";

import { SolicitudRolForm } from "@/features/solicitudes-rol";

import { useSolicitudRolActor } from "../../use-solicitud-rol-actor";

export default function SolicitudInvEPage() {
	const { actor, isReadOnly } = useSolicitudRolActor();

	return <SolicitudRolForm actor={actor} isReadOnly={isReadOnly} />;
}
