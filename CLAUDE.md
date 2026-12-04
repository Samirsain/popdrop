@AGENTS.md

# POPDROPS project status

Updated December 4, 2026. The storefront and admin order dashboard are implemented in Next.js 16.3.4.

## Implemented

- **Brand assets** come from the POPDROPS brand sheet. `brand-identity/` contains the logos, Instagram profile artwork, color tokens, and brand reference.
- **Storefront** includes the homepage, shop, collections, and product pages. The demo catalog supports search, filters, size selection, wishlist, currency previews, and a persistent shopping bag. Add to Bag shows a confirmation and updates the bag count.
- **Current hero** is the six-look Runway from `v2.md`. The homepage uses `components/runway-hero.tsx`, `components/runway.css`, and `public/runway.js`. The standalone page is `public/runway.html` and can be rebuilt with `npm run export:runway`.
- **Order dashboard** at `/admin` includes order counts, paid totals by currency, date and payment-status filters, pagination, and individual order details. It runs with demo data by default. The code supports token-protected access and read-only Stripe Checkout Session data through the settings in `.env.example`.

## Pending

- **Live commerce.** The catalog, prices, and currency rates are demo data, and the checkout button opens a preview message. Live checkout still needs implementation. The admin Stripe read connection still needs verification with configured credentials.

## Local development

Run `npm run dev` and open `http://localhost:3000`. Use `/admin` for the demo order dashboard. The project brief is in `popdrops.md`, and the visual direction is in `popdrop's-design.md`.

The current code passed `npm run lint`, `npm run typecheck`, and `npm run build`.
