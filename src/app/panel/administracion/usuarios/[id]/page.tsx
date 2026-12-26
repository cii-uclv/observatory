"use client";

import { useParams } from "next/navigation";

import { UserDetail } from "@/features/admin-users";
import { useSession } from "@/features/auth";

export default function UsuarioDetallePage() {
	const params = useParams();
	const { session } = useSession();
	const raw = params.id;
	const rawId = Array.isArray(raw) ? raw[0] : raw;
	const parsed = rawId ? Number(rawId) : Number.NaN;
	const userId = Number.isInteger(parsed) && parsed > 0 ? parsed : null;

	return <UserDetail userId={userId} currentUserId={session?.user.user_id} />;
}
