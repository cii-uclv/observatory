"use client";

import { useSyncExternalStore } from "react";

import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

function readTheme(): Theme {
	if (typeof window === "undefined") return "dark";
	const stored = window.localStorage.getItem("ocem-theme");
	return stored === "light" ? "light" : "dark";
}

function subscribe(callback: () => void) {
	window.addEventListener("storage", callback);
	window.addEventListener("ocem-theme-change", callback);
	return () => {
		window.removeEventListener("storage", callback);
		window.removeEventListener("ocem-theme-change", callback);
	};
}

export function ThemeToggle() {
	const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
	const mounted = useSyncExternalStore(
		() => () => {},
		() => true,
		() => false
	);

	function toggle() {
		const next: Theme = theme === "dark" ? "light" : "dark";
		document.documentElement.classList.toggle("dark", next === "dark");
		window.localStorage.setItem("ocem-theme", next);
		window.dispatchEvent(new Event("ocem-theme-change"));
	}

	const label = theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro";

	return (
		<button
			type="button"
			onClick={toggle}
			aria-label={label}
			title={label}
			className="border-border bg-background/60 text-muted-foreground hover:text-foreground hover:border-primary/50 focus-visible:ring-ring inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:outline-none"
		>
			{mounted ? (
				theme === "dark" ? (
					<Sun className="size-4" aria-hidden="true" />
				) : (
					<Moon className="size-4" aria-hidden="true" />
				)
			) : (
				<span className="size-4" aria-hidden="true" />
			)}
		</button>
	);
}
