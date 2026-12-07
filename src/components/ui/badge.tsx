import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
	"inline-flex items-center gap-1.5 rounded-md border font-medium tracking-[0.02em] transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
	{
		variants: {
			variant: {
				default: "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15",
				secondary: "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
				destructive:
					"border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/15",
				warning: "border-warning/30 bg-warning/10 text-warning-foreground hover:bg-warning/15",
				success: "border-success/30 bg-success/10 text-success hover:bg-success/15",
				info: "border-info/30 bg-info/10 text-info hover:bg-info/15",
				outline:
					"text-foreground border-border bg-transparent hover:bg-accent hover:text-accent-foreground",
				signal: "border-primary/40 bg-primary text-primary-foreground",
			},
			size: {
				xs: "px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.08em]",
				sm: "px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.08em]",
				md: "px-2.5 py-1 text-xs",
				lg: "px-3 py-1.5 text-sm",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "md",
		},
	}
);

export interface BadgeProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
	dot?: boolean;
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
	({ className, variant, size, dot, children, ...props }, ref) => {
		return (
			<div
				ref={ref}
				className={cn(badgeVariants({ variant, size }), className)}
				role={dot ? "status" : undefined}
				aria-label={dot ? "Status indicator" : undefined}
				{...props}
			>
				{dot ? <span className="h-2 w-2 rounded-full bg-current" /> : children}
			</div>
		);
	}
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
