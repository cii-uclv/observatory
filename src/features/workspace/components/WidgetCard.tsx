import type { ReactNode } from "react";
import Link from "next/link";

import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui";

interface WidgetCardProps {
	title: string;
	description?: string;
	actionLabel?: string;
	actionHref?: string;
	children: ReactNode;
}

export function WidgetCard({
	title,
	description,
	actionLabel,
	actionHref,
	children,
}: WidgetCardProps) {
	return (
		<Card padding="none" className="flex h-full flex-col">
			<CardHeader className="flex-row items-start justify-between gap-3 pb-2">
				<div className="space-y-1">
					<CardTitle className="text-base font-semibold">{title}</CardTitle>
					{description && <p className="text-muted-foreground text-xs">{description}</p>}
				</div>
				{actionLabel && actionHref && (
					<Link href={actionHref} className="text-primary text-xs font-semibold hover:underline">
						{actionLabel}
					</Link>
				)}
			</CardHeader>
			<CardBody className="pt-2">{children}</CardBody>
		</Card>
	);
}
