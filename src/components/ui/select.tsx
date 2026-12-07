import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const selectVariants = cva(
	"flex w-full appearance-none rounded-md border bg-background/60 pr-9 text-sm text-foreground transition-[border-color,box-shadow,background-color] outline-none placeholder:text-muted-foreground/80",
	{
		variants: {
			variant: {
				default: "border-input focus:border-primary/60 focus:ring-2 focus:ring-ring/25",
				error: "border-destructive focus:border-destructive focus:ring-2 focus:ring-destructive/25",
				success: "border-success/60 focus:border-success focus:ring-2 focus:ring-success/25",
				ghost:
					"border-transparent bg-muted focus:border-primary/60 focus:ring-2 focus:ring-ring/20",
			},
			size: {
				sm: "h-8 px-2.5 text-xs",
				md: "h-10 px-3 text-sm",
				lg: "h-11 px-4 text-sm",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "md",
		},
	}
);

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> &
	VariantProps<typeof selectVariants>;

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
	({ className, variant, size, children, ...props }, ref) => {
		return (
			<div className="relative w-full">
				<select ref={ref} className={cn(selectVariants({ variant, size }), className)} {...props}>
					{children}
				</select>
				<ChevronDownIcon
					className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-60"
					aria-hidden="true"
				/>
			</div>
		);
	}
);
Select.displayName = "Select";

export type SelectItemProps = React.OptionHTMLAttributes<HTMLOptionElement>;

const SelectItem = React.forwardRef<HTMLOptionElement, SelectItemProps>(
	({ className, children, ...props }, ref) => {
		return (
			<option ref={ref} className={cn("text-foreground", className)} {...props}>
				{children}
			</option>
		);
	}
);
SelectItem.displayName = "SelectItem";

export { Select, SelectItem, selectVariants };
