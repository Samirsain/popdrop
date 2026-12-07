@AGENTS.md

# POPDROPS project status

Updated December 7, 2026. The storefront and admin order dashboard are implemented in Next.js 16.3.4.

## Implemented

- **Brand assets** come from the POPDROPS brand sheet. `brand-identity/` contains the logos, Instagram profile artwork, color tokens, and brand reference.
- **Catalog** has only the owner's real products: 83 items across Fashion (men and women, tops and bottoms), Footwear and Watches, from 25 brands. Every product is priced 30% under the brand's US retail, shown struck through beside our price. Product data, outfit pairs and brand helpers are in `lib/catalog.ts`; photos are in `public/products/<slug>/`. There are no mock or demo products.
- **Storefront design** uses warm neutrals, full-width editorial photography and live headlines over the artwork. Tokens are in `app/tokens.css`, base rules in `app/base.css`, and component styles in `app/globals.css`. Product context is in `PRODUCT.md`.
- **Storefront pages:** home (hero, Just dropped, categories, outfit pairs, price promise, brands A to Z), shop and collections with category, gender, tops/bottoms, brand, sort and search filters held in the URL, categories and brands, product pages with size picker, saved finds, checkout, order confirmation and accounts.
- **Campaign graphics** are delivered under `public/graphics/` and wired through `lib/graphics.ts`. The brief is `work.md`, and the delivered sources are recorded in `public/graphics/graphics-sources.json`.
- **Order dashboard** at `/admin` includes order counts, paid totals by currency, date and payment-status filters, pagination, and individual order details. Its sample orders use real products. The code supports token-protected access and read-only Stripe Checkout Session data through the settings in `.env.example`.
- **Checkout** reviews the bag and confirms test orders in the same browser. Set `POPDROPS_STRIPE_CHECKOUT_KEY` and `POPDROPS_CHECKOUT_ORIGIN` to test Stripe-hosted checkout and server-verified order confirmation.
- **Customer accounts** use Supabase email codes. Signed Stripe events write orders through a PostgreSQL migration with customer-scoped access. See [storefront setup](docs/storefront-setup.md) for Supabase and Vercel configuration.

## Pending

- **Live commerce.** Shipping, tax, returns and fulfilment are not set up, and currency rates are samples. Brand product photos need image-rights clearance before a public launch.

## Local development

Run `npm run dev` and open `http://localhost:3000`. Use `/admin` for the demo order dashboard. The PRD is `popdrops.md`; `PRODUCT.md` is the condensed product record.

The current code passed `npm run lint`, `npm run typecheck`, and `npm run build`.
