import { NavigationItem } from "@/types/navigations";

// Main navigation links
export const NAVIGATION_MAIN: NavigationItem[] = [
	{ label: "Inicio", href: "/" },
	{ label: "Quiénes Somos", href: "/about" },
	{ label: "Roles", href: "/roles" },
	{ label: "Contacto", href: "/contact" },
];

// Call-to-action navigation link (guest)
export const NAVIGATION_CTA: NavigationItem = {
	label: "Iniciar Sesión",
	href: "/login",
};

// Call-to-action navigation link (authenticated)
export const NAVIGATION_PANEL_CTA: NavigationItem = {
	label: "Ir al panel",
	href: "/panel",
};

// Modules navigation links
export const NAVIGATION_MODULES: NavigationItem[] = [
	{ label: "Buscador Inteligente", href: "/modules/smart_search" },
	{ label: "Geoportal Nacional", href: "/modules/national_geoportal" },
	{ label: "Estadísticas Sectoriales", href: "/modules/sector_statistics" },
	{ label: "Boletines Técnicos", href: "/modules/technical_bulletins" },
	{ label: "Gestión con IA", href: "/modules/ai_management" },
];

// Security navigation links
export const NAVIGATION_SECURITY: NavigationItem[] = [
	{ label: "Centro de Alertas", href: "/security/alert_center" },
	{ label: "Registro de Usuarios", href: "/security/user_registration" },
	{ label: "Política de Privacidad", href: "/security/privacy_policy" },
	{ label: "Soporte Técnico", href: "/security/technical_support" },
];

// Footer legal navigation links
export const NAVIGATION_FOOTER_LEGAL: NavigationItem[] = [
	{ label: "Aviso Legal", href: "/legal_notice" },
	{ label: "Roles del Sistema", href: "/roles" },
	{ label: "Mapa del Sitio", href: "/site_map" },
];
