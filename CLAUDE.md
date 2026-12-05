@AGENTS.md

# POPDROPS project status

Updated December 4, 2026. The storefront and admin order dashboard are implemented in Next.js 16.3.4.

## Implemented

- **Brand assets** come from the POPDROPS brand sheet. `brand-identity/` contains the logos, Instagram profile artwork, color tokens, and brand reference.
- **Storefront** includes the homepage, shop, collections, and product pages. The demo catalog supports search, filters, size selection, wishlist, currency previews, and a persistent shopping bag. Add to Bag shows a confirmation and updates the bag count.
- **Current hero** is the six-look Runway from `v2.md`. The homepage uses `components/runway-hero.tsx`, `components/runway.css`, and `public/runway.js`. The standalone page is `public/runway.html` and can be rebuilt with `npm run export:runway`.
- **Order dashboard** at `/admin` includes order counts, paid totals by currency, date and payment-status filters, pagination, and individual order details. It runs with demo data by default. The code supports token-protected access and read-only Stripe Checkout Session data through the settings in `.env.example`.
- **Checkout** reviews the bag and confirms demo orders in the same browser. Set `POPDROPS_STRIPE_CHECKOUT_KEY` and `POPDROPS_CHECKOUT_ORIGIN` to test Stripe-hosted checkout and server-verified order confirmation. The read-only admin key can be configured for the same Stripe sandbox to see those test orders.
- **Customer accounts** use Supabase email codes. Signed Stripe events write orders through a PostgreSQL migration with customer-scoped access. See [storefront setup](docs/storefront-setup.md) for Supabase and Vercel configuration.
- **Storefront interaction** combines Motion for UI feedback, GSAP and Lenis for the desktop campaign, and an on-demand Three.js Cloud Runner stage with a photo fallback.

## Pending

- **Live commerce.** The catalog, prices, and currency rates are demo data. Live checkout needs the approved catalog, shipping, tax, and fulfilment setup. Stripe sandbox and admin connections require account credentials for end-to-end verification.

## Local development

Run `npm run dev` and open `http://localhost:3000`. Use `/admin` for the demo order dashboard. The project brief is in `popdrops.md`, and the visual direction is in `popdrop's-design.md`.

The current code passed `npm run lint`, `npm run typecheck`, and `npm run build`.
