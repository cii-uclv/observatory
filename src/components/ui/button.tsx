import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 rounded-md border border-transparent font-medium tracking-[0.01em] transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-primary/90 active:bg-primary/95",
				destructive:
					"bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/95",
				outline:
					"border-border bg-transparent text-foreground hover:border-primary/50 hover:bg-accent hover:text-foreground active:bg-accent/90",
				secondary:
					"border-border bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/90",
				ghost: "text-foreground hover:bg-accent hover:text-foreground active:bg-accent/90",
				link: "h-auto px-0 text-primary underline-offset-4 hover:underline",
				warning: "bg-warning text-warning-foreground hover:bg-warning/90 active:bg-warning/95",
				success: "bg-success text-success-foreground hover:bg-success/90 active:bg-success/95",
				signal:
					"border-primary/40 bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/95",
			},
			size: {
				xs: "h-7 px-2.5 text-[0.7rem]",
				sm: "h-8 px-3 text-xs",
				md: "h-10 px-4 text-sm",
				lg: "h-11 px-6 text-sm",
				xl: "h-12 px-8 text-base",
				icon: "h-10 w-10",
				"icon-sm": "h-8 w-8",
				"icon-lg": "h-12 w-12",
			},
			fullWidth: {
				true: "w-full",
				false: "",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "md",
			fullWidth: false,
		},
	}
);

export interface ButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
	loading?: boolean;
	leftIcon?: React.ReactNode;
	rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			className,
			variant,
			size,
			fullWidth,
			loading,
			disabled,
			leftIcon,
			rightIcon,
			children,
			...props
		},
		ref
	) => {
		const isDisabled = disabled || loading;
		return (
			<button
				ref={ref}
				className={cn(buttonVariants({ variant, size, fullWidth }), className)}
				disabled={isDisabled}
				aria-disabled={isDisabled}
				aria-busy={loading}
				{...props}
			>
				{loading && (
					<svg
						className="mr-2 h-4 w-4 animate-spin"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
						/>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						/>
					</svg>
				)}
				{!loading && leftIcon && <span className="mr-2">{leftIcon}</span>}
				{children}
				{!loading && rightIcon && <span className="ml-2">{rightIcon}</span>}
			</button>
		);
	}
);
Button.displayName = "Button";

export { Button, buttonVariants };
