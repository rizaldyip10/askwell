import type { MetadataRoute } from "next";

/** Owner, API, widget and analytics-relay paths: nothing there for a crawler. */
export const DISALLOWED_PATHS = ["/dashboard", "/api", "/embed", "/sign-in", "/sign-up", "/relay"] as const;

// The landing page is the only public page, so no sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...DISALLOWED_PATHS] },
  };
}
