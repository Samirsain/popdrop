/** The public origin: POPDROPS_SITE_URL, else Vercel's production then deployment URL, else local dev. */
export function siteOrigin() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return process.env.POPDROPS_SITE_URL || (vercel ? `https://${vercel}` : `http://localhost:${process.env.PORT || 3000}`);
}

/**
 * Search engines may list the store only once POPDROPS_INDEXABLE=true is set for launch.
 * Until then robots.txt and every page's robots meta ask them to stay away: checkout is in test mode
 * and the brand photos await image-rights clearance.
 */
export const isIndexable = () => process.env.POPDROPS_INDEXABLE === "true";
