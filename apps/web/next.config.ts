import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import { withContentCollections } from "@content-collections/next";

// Cohabi Cut is served under cohabi.org/cut, beside the Commons. NEXT_PUBLIC_BASE_PATH=/cut in production;
// unset for local development at /.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;
// Local development only: COMMONS_ORIGIN (e.g. http://127.0.0.1:8787) proxies the Commons' own paths, so the
// "From Cohabi" tab works on localhost. In production the site's proxy (Caddy) already serves these paths.
const commons = process.env.COMMONS_ORIGIN;

const nextConfig: NextConfig = {
	basePath,
	async rewrites() {
		if (!commons) return [];
		return ["api", "images", "audio", "videos"].map((p) => ({
			source: `/${p}/:path*`,
			destination: `${commons}/${p}/:path*`,
			basePath: false as const,
		}));
	},
	compiler: {
		removeConsole: process.env.NODE_ENV === "production",
	},
	reactStrictMode: true,
	productionBrowserSourceMaps: true,
	output: "standalone",
	// Cohabi Cut lands on your projects, not on OpenCut's marketing page.
	async redirects() {
		return [{ source: "/", destination: "/projects", permanent: false }];
	},
	images: {
		// No server-side image resizing: no native "sharp" binary to match the server's ARM CPU.
		unoptimized: true,
		remotePatterns: [
			{
				protocol: "https",
				hostname: "plus.unsplash.com",
			},
			{
				protocol: "https",
				hostname: "images.unsplash.com",
			},
			{
				protocol: "https",
				hostname: "images.marblecms.com",
			},
			{
				protocol: "https",
				hostname: "lh3.googleusercontent.com",
			},
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
			},
			{
				protocol: "https",
				hostname: "api.iconify.design",
			},
			{
				protocol: "https",
				hostname: "api.simplesvg.com",
			},
			{
				protocol: "https",
				hostname: "api.unisvg.com",
			},
			{
				protocol: "https",
				hostname: "cdn.brandfetch.io",
			},
		],
	},
};

// A fresh install can hold two copies of Next's types (the app's and the workspace root's); they're the same
// version, so this cast only tells TypeScript so (the CI build failed on it, 2026-11-24).
// Both sides are cast through unknown: on some installs the mismatch shows up at withBotId's argument too
// (bun CI, 2026-12-02), and the types really are the same version.
export default withContentCollections(
	withBotId(
		nextConfig as unknown as Parameters<typeof withBotId>[0],
	) as unknown as Parameters<typeof withContentCollections>[0],
);
