"use client";

import { NotificationPreferencesForm } from "@/features/account";

import { useAccountActor } from "../use-account-actor";

export default function PreferenciasAccountPage() {
	const { actor, isReadOnly } = useAccountActor();

	return <NotificationPreferencesForm actor={actor} isReadOnly={isReadOnly} />;
}
