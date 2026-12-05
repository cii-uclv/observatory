"use client";

import { SolicitudesRolListView } from "@/features/solicitudes-rol";

import { useSolicitudRolActor } from "../use-solicitud-rol-actor";

export default function SolicitudesRolPage() {
	const { actor, isReadOnly } = useSolicitudRolActor();

	return <SolicitudesRolListView actor={actor} isReadOnly={isReadOnly} />;
}
