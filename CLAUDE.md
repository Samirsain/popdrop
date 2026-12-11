@AGENTS.md

# Active handoff — match the POPDROPS Framer draft in Next.js

Updated December 8, 2026. The owner asked Claude to continue this implementation in `C:\Users\Sai\Desktop\popdrop`. The latest request is to make the existing POPDROPS Next.js storefront look and move like the POPDROPS-branded Framer draft. The [ZEVA-copy Framer draft](https://framer.com/projects/ZEVA-copy--3H4k4CIcm4YpoewmYg3s) is the visual reference. Its existing orange-and-cream layout now shows the POPDROPS logo, the streetwear cutout, and the real catalog. Use the earlier `D:\codex.md` and `codex-banner.md` for store requirements and artwork provenance. Follow the Framer draft for the current visual direction.

## Status

Implemented in the working tree on December 8, 2026, not yet committed. Branch `popdrops-2.0` and its remote still point at `085f29d`. Preserve unrelated untracked files.

- **Homepage** (`app/(storefront)/page.tsx`, `components/home-sections.tsx`): Anton POP / DROPS hero with the orange band and cutout, featured 9060 line, Just landed rail beside a featured find, the orange Shop by edit switcher (one open edit at a time, `aria-expanded`), Why POPDROPS with the bracketed gallery, Style it, questions, the new-drops band and the dark footer (`components/footer.tsx`).
- **Shop and product pages**: `/shop` has no banner (removed December 9, 2026 at the owner's request). Its category tiles sit beside the title. Each tile shows a real-product cutout (`art/story-*.webp`) in a 4:5 cream frame with the label underneath. The page also has checklist filters on wide screens, numbered cards with the markdown and colour, the winter-edit promo after eight products on `/shop`, and a product column with policy cards and numbered details. Filters, search, sizes, saved items, bag and demo checkout are unchanged underneath.
- **Tokens**: orange replaces lime inside `.storefront` only; the admin desk keeps the root tokens. The orange panels anchor their gradient stops in rem so small white text stays at 4.5:1 or better.
- **Verified**: lint, typecheck and production build pass. A Playwright pass on the production build covered the edit switcher, arrivals rail, hero product link, gender and aisle filters, search, promo, gallery, size validation, bag, saved finds and the demo checkout, all passing with no page errors.
- **Cutouts**: Codex delivered all seven from `codex-cutouts.md` (C01–C07, real catalog photos with backgrounds removed, recorded in `public/art/manifest.json`), and they are live. The hero uses the clean C01 re-cut, so its "Featured in this look" line stays accurate. Cutout tiles let their drop shadow overflow instead of clipping it. On phones, Shop by edit uses a portrait frame and Why POPDROPS gives Fashion its own row.
- **Order confirmed animation** (December 9, 2026): `/checkout/success` replaces the packing photo with `components/delivery-scene.tsx`. The owner picked it from a mix of two options. A kraft box drops, the flaps close, and the orange tape and the `public/brand/popdrops-favicon.svg` sticker go on. The rider then loads the box and rides on a loop past a drifting skyline. It's CSS-only (`ds-*` in `app/globals.css`) and adds no dependency. Reduced motion shows the loaded scooter as a still, and pending payments show no scene. `confirmation-packing.webp` is now unused.
- **Not carried over from the Framer template**: the header search field and Shop now button, the newsletter form and discount, the View more pagination, and its shipping and repair promises.
- **3D tag and fly to bag** (December 11, 2026): the chrome POP tag (`components/three/pop-tag-scene.tsx`, now with an orange inset) floats in the New drops band through `components/home/pop-tag.tsx`. It loads only on desktops with a fine pointer, WebGL2 and motion allowed; elsewhere nothing shows (the lime `art/pop-tag-poster.webp` is unused). Every add to the bag passes the pressed button to `addMany`, and `lib/fly-to-bag.ts` flies the product photo into the header bag (Web Animations API) before the drawer opens. Reduced motion skips the flight.
- **GSAP scroll motion and footer ribbons** (December 11, 2026): `components/motion/scroll-motion.tsx`, mounted once in the storefront layout and rebuilt per route, uses GSAP SplitText to raise `.display-head` and the New drops heading line by line from a mask (it sets the `aria-label` from `innerText`, since SplitText's own label drops `<br>` spaces), ScrollTrigger.batch for `.card-grid` and `.arrival-grid` cards, a scrubbed `yPercent` drift on `[data-parallax]` (hero cutout, New drops silhouettes; 64rem and up) and a magnetic lean on primary buttons for fine pointers. `Reveal` no longer animates headings or cards. `components/footer-ribbons.tsx` adapts ThreeUI's MIT "Ribbon Field" shader (raw WebGL) in the brand oranges behind the footer, alpha capped at 0.28 for text contrast, 48rem and up, paused off screen. Reduced motion turns all of it off.

The Framer screenshots are in `C:\Users\Sai\AppData\Local\Temp\popdrops-framer-reference-*.jpg`; open the [Framer draft](https://framer.com/projects/ZEVA-copy--3H4k4CIcm4YpoewmYg3s) if they are gone.

# POPDROPS project status

Updated December 7, 2026. The storefront and admin order dashboard are implemented in Next.js 16.3.4.

## Implemented

- **Brand assets** come from the POPDROPS brand sheet. `brand-identity/` contains the logos, Instagram profile artwork, color tokens, and brand reference.
- **Catalog** has only the owner's real products: 83 items across Fashion (men and women, tops and bottoms), Footwear and Watches, from 25 brands. Every product is priced 30% under the brand's US retail, shown struck through beside our price. Product data, outfit pairs and brand helpers are in `lib/catalog.ts`; photos are in `public/products/<slug>/`. There are no mock or demo products.
- **Storefront design** uses warm neutrals, full-width editorial photography and live headlines over the artwork. Tokens are in `app/tokens.css`, base rules in `app/base.css`, and component styles in `app/globals.css`. Product context is in `PRODUCT.md`.
- **Storefront pages:** home (hero, Just dropped, categories, outfit pairs, price promise, brands A to Z), shop and collections with category, gender, tops/bottoms, brand, sort and search filters held in the URL, categories and brands, product pages with size picker, saved finds, checkout, order confirmation and accounts.
- **Campaign graphics** are delivered under `public/graphics/` and wired through `lib/graphics.ts`. The brief is `work.md`, and the delivered sources are recorded in `public/graphics/graphics-sources.json`.
- **Order dashboard** at `/admin` includes order counts, paid totals by currency, date and payment-status filters, pagination, and individual order details. Its sample orders use real products. The code supports token-protected access and read-only Stripe Checkout Session data through the settings in `.env.example`.
- **Local currency** (December 9, 2026, branch `local-currency`):
  - `proxy.ts` saves the visitor's country from the Vercel or Cloudflare header in the `pd_country` cookie, and the footer selector overrides it.
  - `lib/rates.ts` fetches USD rates from open.er-api.com, cached daily.
  - `lib/markets.ts` turns USD cents into whole-unit local prices for 221 countries across 129 Stripe currencies. Anything else falls back to USD.
  - Checkout recomputes amounts on the server, so the charged price is the shown price.
  - Storefront pages now render per request.
  - Tests: `npm test`. Design and plan: `docs/superpowers/`.
- **Search** opens a themed panel: a pill field with the submit inside, brand names typing themselves in while empty, and brand chips. All dialogs mount inside `.storefront` through `components/ui/storefront-portal.tsx`, so they use the orange theme.
- **App Brainy guide pass** (December 10, 2026; the owner's guide covered search results, checkout and drop pages; drop pages were skipped because no product has a release date):
  - Product cards: name, then our price in bold with retail struck through and a quiet tinted "30% off" pill (#B33C0C on #FCE7DA, 4.9:1; the guide's #E5484D fails contrast), then colour. The heart and a "+" quick add sit on the photo, always visible.
  - Shop filters are link chips (search first, then Who it's for, Type, Sort, Brand): swipeable rows under 64rem, the checklist sidebar above. No dropdowns or Apply button; Enter searches and keeps brand and sort.
  - Checkout lists Items, Shipping and tax (pending), then a bold Total directly above the button.
  - An empty bag (drawer and `/checkout`) suggests four products. Product pages write the `pd_seen` cookie (last 12 slugs, 180 days, `lib/interests.ts`); `pickForYou` in `lib/catalog.ts` ranks by brand, aisle and men/women/tops/bottoms against those views and saved finds, leaves those out, and shows trending products without history. Tests: `scripts/interests.test.mjs`. The privacy page names the cookie.
- **Delivery address** (December 10, 2026): the test checkout asks for the address (country from the region picker; name, phone, address, city and PIN required) and shows "Arrives in N days, by <date>" as soon as the PIN is valid. N is 7 to 10, fixed per country and PIN (`deliveryDays` in `lib/delivery.ts`, a stand-in until a carrier quotes). `placeOrder` validates the address server-side; the demo receipt keeps it, and the confirmation shows the date and "Deliver to". Stripe mode is unchanged: Stripe collects the address and shows no estimate. Tests: `scripts/delivery.test.mjs`.
- **Branded receipt** (December 10, 2026): the confirmation's receipt (`components/order-confirmation.tsx`, `.receipt-*` in `app/globals.css`) is a white sheet on a stone band. It has an ink header with the dark logo and order number over the orange rule. Below that come the order date and time, payment and status pill, the delivery address with phone, and the estimated arrival. Then item rows with photo, brand, colour, size, quantity, our price and struck retail, then the saving against brand retail, and a tear-line footer. Demo receipt items now also keep `retail`, `slug`, `variant` and `colour`; older receipts still show, without photos or a saving. **Download PDF** calls `window.print()`. The print rules hide everything but the sheet, which fits on one A4 page, and the page title becomes "POPDROPS receipt <order>" so the saved file is named after the order. No PDF library is used.
- **Product reviews** (December 10, 2026): the owner chose Supabase storage and reviews by anyone, name only, no sign-in. Under the product title is "★ 4.2 · 5 reviews", linking to `#reviews`. That section (`components/reviews.tsx`) shows the average, partial stars (a CSS mask), rating bars and the newest six reviews, with the rest folded below. The form (`components/review-form.tsx`) takes 1 to 5 stars, a name, an optional title and the review. `submitReview` in `app/(storefront)/products/[slug]/actions.ts` checks it with `reviewInput` in `lib/reviews.ts` (no links). It also has a hidden honeypot field and allows 5 reviews per network per day, keyed by an HMAC of the address (`lib/supabase/reviews.ts`). Table: `supabase/migrations/202612100001_popdrops_reviews.sql`. Visitors read visible rows with the publishable key and never see the writer hash; only the secret key writes. The owner hides a review with `hidden = true`. Without all three Supabase keys the section says "Reviews open soon" (the live site, December 10). No sample reviews were added. Tests: `scripts/reviews.test.mjs`. The migration was checked in a local Postgres, and the full flow against a local PostgREST stand-in.
- **Launch basics** (December 9, 2026):
  - `app/robots.ts` and `app/sitemap.ts`. The sitemap covers 102 public pages.
  - `app/(storefront)/error.tsx` keeps the header and footer, and `app/global-error.tsx` is a plain fallback.
  - `next.config.ts` adds HSTS, nosniff, the referrer policy, frame blocking, a permissions policy and a minimal CSP. It also removes `X-Powered-By`.
  - The store stays out of search engines until `POPDROPS_INDEXABLE=true` is set and the site redeploys.
  - `lib/site.ts` holds the origin and that switch. Text pages live in `lib/content-pages.ts`.
- **Checkout** reviews the bag and confirms test orders in the same browser. Set `POPDROPS_STRIPE_CHECKOUT_KEY` and `POPDROPS_CHECKOUT_ORIGIN` to test Stripe-hosted checkout and server-verified order confirmation.
- **Customer accounts** use Supabase email codes. Signed Stripe events write orders through a PostgreSQL migration with customer-scoped access. See [storefront setup](docs/storefront-setup.md) for Supabase and Vercel configuration.

## Pending

- **Live commerce.** Shipping, tax, returns and fulfilment are not set up. Visitors whose country is not in `lib/markets.ts` can only enter a US shipping address until the shipping countries are decided. Brand product photos need image-rights clearance before a public launch. If the store sells to the EU or UK, the `pd_seen` personalisation cookie needs a consent choice first.

## Local development

Run `npm run dev` and open `http://localhost:3000`. Use `/admin` for the demo order dashboard. The PRD is `popdrops.md`; `PRODUCT.md` is the condensed product record.

For the current verification status, see the active handoff above.
