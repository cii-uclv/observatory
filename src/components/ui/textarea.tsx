import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const textareaVariants = cva(
	"flex w-full rounded-md border bg-background/60 px-3 py-2.5 text-sm text-foreground transition-[border-color,box-shadow,background-color] outline-none placeholder:text-muted-foreground/80",
	{
		variants: {
			variant: {
				default: "border-input focus:border-primary/60 focus:ring-2 focus:ring-ring/25",
				error: "border-destructive focus:border-destructive focus:ring-2 focus:ring-destructive/25",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	}
);

export interface TextareaProps
	extends
		React.TextareaHTMLAttributes<HTMLTextAreaElement>,
		VariantProps<typeof textareaVariants> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ className, variant, ...props }, ref) => {
		return (
			<textarea ref={ref} className={cn(textareaVariants({ variant }), className)} {...props} />
		);
	}
);
Textarea.displayName = "Textarea";

export { Textarea, textareaVariants };
