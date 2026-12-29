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

/** The registered business behind the store, as filed in New Mexico. Shown in the footer, legal pages and receipts. */
export const company = {
  name: "POPDROP LLC",
  street: "1209 Mountain Road Pl NE, Ste R",
  city: "Albuquerque, NM 87110",
  country: "USA",
  email: "support@popdrop.life",
};
export const companyAddress = `${company.street}, ${company.city}, ${company.country}`;
