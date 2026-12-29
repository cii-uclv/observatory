"use client";

import { Input } from "@/components/ui";

const DEFAULT_TIME = "23:59";
const VALUE_PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/;

interface ExpirationDateTimeFieldProps {
	id: string;
	value: string;
	onChange: (value: string) => void;
}

export function ExpirationDateTimeField({ id, value, onChange }: ExpirationDateTimeFieldProps) {
	const match = value.match(VALUE_PATTERN);
	const datePart = match?.[1] ?? "";
	const timePart = match?.[2] ?? DEFAULT_TIME;

	return (
		<div className="flex gap-2">
			<Input
				id={id}
				type="date"
				value={datePart}
				onChange={(event) => {
					const nextDate = event.target.value;
					onChange(nextDate ? `${nextDate}T${timePart || DEFAULT_TIME}` : "");
				}}
				className="flex-1"
			/>
			<Input
				id={`${id}_time`}
				type="time"
				value={timePart}
				disabled={!datePart}
				aria-label="Hora de expiración"
				onChange={(event) => {
					if (!datePart) return;
					onChange(`${datePart}T${event.target.value || DEFAULT_TIME}`);
				}}
				className="w-28"
			/>
		</div>
	);
}
