import { NavigationItem } from "@/types/navigations";

export const NAVIGATION_MAIN: NavigationItem[] = [
	{ label: "Inicio", href: "/" },
	{ label: "Quiénes Somos", href: "/about" },
	{ label: "Roles", href: "/roles" },
];

export const NAVIGATION_CTA: NavigationItem = {
	label: "Iniciar Sesión",
	href: "/login",
};

export const NAVIGATION_PANEL_CTA: NavigationItem = {
	label: "Ir al panel",
	href: "/panel",
};

export const NAVIGATION_FOOTER: NavigationItem[] = [
	{ label: "Inicio", href: "/" },
	{ label: "Quiénes Somos", href: "/about" },
	{ label: "Roles del Sistema", href: "/roles" },
	{ label: "Panel", href: "/panel" },
];
