"use client";

import { useSession } from "../hooks/useSession";

import { ExternalResearcherInvite } from "./ExternalResearcherInvite";

export function ExternalResearcherInviteSection() {
	const { session, isLoading } = useSession();

	if (isLoading || !session) {
		return null;
	}

	return <ExternalResearcherInvite session={session} />;
}
