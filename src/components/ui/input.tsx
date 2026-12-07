import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const inputVariants = cva(
	"flex w-full rounded-md border bg-background/60 text-sm text-foreground transition-[border-color,box-shadow,background-color] outline-none placeholder:text-muted-foreground/80",
	{
		variants: {
			variant: {
				default: "border-input focus:border-primary/60 focus:ring-2 focus:ring-ring/25",
				error: "border-destructive focus:border-destructive focus:ring-2 focus:ring-destructive/25",
				success: "border-success/60 focus:border-success focus:ring-2 focus:ring-success/25",
				ghost:
					"border-transparent bg-muted focus:border-primary/60 focus:ring-2 focus:ring-ring/20",
			},
			inputSize: {
				sm: "h-8 px-2.5 text-xs",
				md: "h-10 px-3 text-sm",
				lg: "h-11 px-4 text-sm",
			},
		},
		defaultVariants: {
			variant: "default",
			inputSize: "md",
		},
	}
);

export interface InputProps
	extends React.InputHTMLAttributes<HTMLInputElement>, VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, variant, inputSize, type = "text", ...props }, ref) => {
		return (
			<input
				ref={ref}
				type={type}
				className={cn(inputVariants({ variant, inputSize }), className)}
				{...props}
			/>
		);
	}
);
Input.displayName = "Input";

export { Input, inputVariants };
