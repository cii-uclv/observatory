"use client";

import { useState } from "react";
import Link from "next/link";

import { ArrowRight, BadgeCheck, Clock } from "lucide-react";

import { Badge, Button, buttonVariants } from "@/components/ui";
import { buildLoginPath } from "@/lib/auth/redirect";
import { cn } from "@/lib/utils";

import { INV_E_ROLE } from "../const/inv-e";
import { useInvEInvitation } from "../hooks/useInvEInvitation";
import { useSession } from "../hooks/useSession";

import { ExternalResearcherRequestDialog } from "./ExternalResearcherRequestDialog";

export function InvERequestCta() {
	const [dialogOpen, setDialogOpen] = useState(false);
	const { session, isLoading } = useSession();
	const { status, markRequested } = useInvEInvitation({ session });

	if (isLoading) {
		return null;
	}

	if (status === "loading") {
		return null;
	}

	if (!session) {
		return (
			<Link
				href={buildLoginPath("/roles")}
				className={cn(buttonVariants({ variant: "outline", size: "sm" }), "self-start")}
			>
				Inicia sesión para solicitar
				<ArrowRight className="ml-2 size-4" aria-hidden="true" />
			</Link>
		);
	}

	if (status === "hidden") {
		if (session.roles.includes(INV_E_ROLE)) {
			return (
				<Badge variant="outline" size="sm" className="border-success/40 self-start">
					<BadgeCheck className="text-success mr-1.5 size-3.5" aria-hidden="true" />
					Rol activo
				</Badge>
			);
		}

		return null;
	}

	if (status === "pending") {
		return (
			<Badge variant="warning" size="sm" className="self-start">
				<Clock className="mr-1.5 size-3.5" aria-hidden="true" />
				Solicitud en revisión
			</Badge>
		);
	}

	return (
		<>
			<Button type="button" size="sm" className="self-start" onClick={() => setDialogOpen(true)}>
				Solicitar acreditación
				<ArrowRight className="ml-2 size-4" aria-hidden="true" />
			</Button>
			<ExternalResearcherRequestDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				session={session}
				onSubmitted={markRequested}
			/>
		</>
	);
}
