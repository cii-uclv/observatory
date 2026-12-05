"use client";

import { SecurityForm } from "@/features/account";

import { useAccountActor } from "../use-account-actor";

export default function SeguridadAccountPage() {
	const { actor, isReadOnly } = useAccountActor();

	return <SecurityForm actor={actor} isReadOnly={isReadOnly} />;
}
