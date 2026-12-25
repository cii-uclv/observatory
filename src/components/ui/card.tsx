import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const cardVariants = cva("rounded-lg border border-border bg-card text-card-foreground", {
	variants: {
		variant: {
			default: "shadow-none",
			elevated: "shadow-sm",
			outlined: "shadow-none bg-transparent",
			interactive:
				"cursor-pointer transition-[border-color,background-color] duration-150 hover:border-primary/40 hover:bg-accent/30",
			panel: "bg-surface-1 shadow-none",
		},
		padding: {
			none: "",
			sm: "p-4",
			md: "p-6",
			lg: "p-8",
		},
	},
	defaultVariants: {
		variant: "default",
		padding: "md",
	},
});

export interface CardProps
	extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
	({ className, variant, padding, ...props }, ref) => {
		return (
			<div ref={ref} className={cn(cardVariants({ variant, padding }), className)} {...props} />
		);
	}
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
	({ className, ...props }, ref) => {
		return <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />;
	}
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
	({ className, ...props }, ref) => {
		return (
			<h3
				ref={ref}
				className={cn("text-2xl leading-none font-semibold tracking-tight", className)}
				{...props}
			/>
		);
	}
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
	HTMLParagraphElement,
	React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
	return <p ref={ref} className={cn("text-muted-foreground text-sm", className)} {...props} />;
});
CardDescription.displayName = "CardDescription";

const CardBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
	({ className, ...props }, ref) => {
		return <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />;
	}
);
CardBody.displayName = "CardBody";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
	({ className, ...props }, ref) => {
		return <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />;
	}
);
CardFooter.displayName = "CardFooter";

export { Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle, cardVariants };
