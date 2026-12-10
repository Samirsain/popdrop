import type { MetadataRoute } from "next";
import { isIndexable, siteOrigin } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/checkout", "/saved", "/api/"] },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
