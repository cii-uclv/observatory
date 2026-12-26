import * as React from "react";

import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
	label?: React.ReactNode;
	description?: React.ReactNode;
	containerClassName?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
	({ className, label, description, containerClassName, id, disabled, ...props }, ref) => {
		const generatedId = React.useId();
		const inputId = id ?? generatedId;
		const describedById = description ? `${inputId}-description` : undefined;

		return (
			<label
				htmlFor={inputId}
				className={cn(
					"group inline-flex items-start gap-2.5 text-sm",
					disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
					containerClassName
				)}
			>
				<span className="relative mt-0.5 inline-flex size-4 shrink-0 items-center justify-center">
					<input
						ref={ref}
						id={inputId}
						type="checkbox"
						disabled={disabled}
						aria-describedby={describedById}
						className={cn(
							"peer border-input bg-background/60 checked:border-primary checked:bg-primary hover:border-primary/60 focus-visible:border-primary focus-visible:ring-ring/35 size-4 appearance-none rounded-sm border transition-colors outline-none focus-visible:ring-2 disabled:cursor-not-allowed",
							className
						)}
						{...props}
					/>
					<CheckIcon
						className="text-primary-foreground pointer-events-none absolute size-3 opacity-0 transition-opacity peer-checked:opacity-100"
						strokeWidth={3}
						aria-hidden="true"
					/>
				</span>
				{label !== undefined || description ? (
					<span className="min-w-0 leading-tight">
						{label !== undefined ? <span className="text-foreground block">{label}</span> : null}
						{description ? (
							<span
								id={describedById}
								className="text-muted-foreground mt-0.5 block text-xs leading-snug"
							>
								{description}
							</span>
						) : null}
					</span>
				) : null}
			</label>
		);
	}
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
