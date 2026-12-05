"use client";

import { ProfileForm } from "@/features/account";

import { useAccountActor } from "../use-account-actor";

export default function PerfilAccountPage() {
	const { actor, isReadOnly } = useAccountActor();

	return <ProfileForm actor={actor} isReadOnly={isReadOnly} />;
}
