import type { Metadata } from "next";
import { Geist, Geist_Mono, Public_Sans } from "next/font/google";

import { Footer, Navbar } from "@/components/layouts";

import { Providers } from "./providers";

import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

const publicSans = Public_Sans({
	subsets: ["latin"],
	weight: ["300", "400", "500", "600", "700", "800"],
	variable: "--font-public-sans",
});

export const metadata: Metadata = {
	title: "Hub Central OCEM - Observatorio Cubano de Energía y Minas",
	description: "Plataforma estratégica cubana",
};

const themeInitScript = `
(() => {
	try {
		const stored = localStorage.getItem("ocem-theme");
		const theme = stored === "light" ? "light" : "dark";
		document.documentElement.classList.toggle("dark", theme === "dark");
	} catch {
		document.documentElement.classList.add("dark");
	}
})();
`;

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="es" className="dark" suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
			</head>
			<body
				className={`${publicSans.className} ${geistSans.variable} ${geistMono.variable} bg-background text-foreground antialiased`}
			>
				<Providers>
					<Navbar />
					<main>{children}</main>
					<Footer />
				</Providers>
			</body>
		</html>
	);
}
