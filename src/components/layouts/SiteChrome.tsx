"use client";

import { usePathname } from "next/navigation";

import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

/**
 * Chooses the public chrome (navbar + footer) or the authenticated workspace
 * shell. The workspace renders its own sidebar/topbar under `/panel`.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const isWorkspace = pathname === "/panel" || pathname.startsWith("/panel/");

	if (isWorkspace) {
		return <>{children}</>;
	}

	return (
		<>
			<Navbar />
			<main>{children}</main>
			<Footer />
		</>
	);
}
