import type { NextConfig } from "next";

import path from "node:path";

const apiUrl = process.env.API_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
	/* config options here */
	reactCompiler: true,
	turbopack: {
		root: path.resolve(__dirname),
	},
	async rewrites() {
		if (!apiUrl) {
			console.warn(
				"[next.config] API_URL is not set; the /api proxy is disabled. " +
					"Set API_URL in .env.local (see .env.example)."
			);
			return [];
		}

		return [
			{
				source: "/api/:path*",
				destination: `${apiUrl}/api/:path*/`,
			},
		];
	},
	images: {
		domains: ["lh3.googleusercontent.com"],
	},
};

export default nextConfig;
module.exports = nextConfig;
