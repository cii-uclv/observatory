"use client";

import { ErrorState } from "@/features/workspace";

export default function PanelError({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	return (
		<div className="flex min-h-[60vh] items-center justify-center p-4">
			<ErrorState
				status={500}
				title="No pudimos cargar esta sección"
				description="Ocurrió un problema al renderizar el panel."
				detail={error.message}
				onRetry={reset}
			/>
		</div>
	);
}
