# POPDROPS — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Product | POPDROPS online store (storefront + Stripe checkout) |
| Version | 2.0 (supersedes the v1 brand summary) |
| Date | 2026-12-04 |
| Status | Draft, waiting on the owner decisions in §15 |
| Companion doc | `popdrop's-design.md` (visual and motion direction) |

### Document precedence

This PRD is the source of truth for **brand, scope, market, stack and payments**. `popdrop's-design.md` is the source of truth for **visual composition** (homepage layout, card anatomy, spacing, art direction). Where the two conflict, this PRD wins. The known conflicts are:

| Topic | `popdrop's-design.md` says | This PRD decides |
|---|---|---|
| Market and currency | USA only, USD formatter | International storefront with an automatic local currency (§7.3) |
| Animation library | Motion, with GSAP only if justified | **GSAP** is the animation system; do not install Motion (§11) |
| Commerce backend | Demo catalog, Supabase-ready adapter | **Stripe** catalog and Stripe Checkout, with no database (§7.2, §7.5) |
| Checkout | Demo-only checkout state | Real Stripe Checkout (test mode until launch) |
| Account | Account icon/flow in the header | No customer accounts in v1, so the header has no account icon |
| "Under $25" collection | Fixed USD threshold | Threshold is converted to the shopper's currency (§7.3) |

---

## 1. Summary

POPDROPS is a discovery-led, multi-category online store for trending, viral and interesting products at accessible prices. Customers come to *find what's popping*: gadgets, sneakers, watches, collectibles, caps and accessories, and everyday finds.

v1 is a fast, animated, product-first storefront built with **Next.js, Tailwind CSS, shadcn/ui and GSAP**. It has three defining constraints:

1. **No admin panel.** The **Stripe Dashboard** is the back office for products, prices, images, orders, refunds, discount codes and customers.
2. **Automatic local currency.** Prices appear in the visitor's local currency, detected from their country, and are charged in that same currency.
3. **Stripe payments.** Stripe Checkout handles cards, wallets, tax and receipts.

**Brand principle:** Make POPDROPS feel like a trusted place to discover what is trending, not just another discount store.

---

## 2. Goals and non-goals

### Goals (v1)

- G1. Launch a working storefront where a shopper can browse, search, add to bag and pay with Stripe.
- G2. Show every price in the shopper's local currency automatically, and make the displayed price equal the charged price.
- G3. Let a non-developer owner run the catalog and orders entirely from the Stripe Dashboard.
- G4. Deliver the POPDROPS identity: minimal, bold, high-contrast and product-first, with purposeful GSAP motion.
- G5. Meet the performance and accessibility targets in §12.

### Non-goals (v1)

- Custom admin panel or CMS
- Customer accounts, login and order history pages (Stripe emails receipts)
- Inventory or stock counts (only sold-out on/off)
- UI translation (the UI is English only; only currency and number formatting are localized)
- Reviews and ratings (no fake reviews; the section stays hidden until a real source exists)
- Subscriptions, marketplace sellers, mobile app, dark mode

---

## 3. Brand identity

### 3.1 Name and positioning

| Item | Decision |
|---|---|
| Brand name | **POPDROPS**: "Pop" (popular) + "Drops" (new releases), a name about viral products and frequent arrivals |
| Primary tagline | **Find What's Popping.** |
| Supporting line | **The Internet's Best Finds.** |
| Homepage campaign headline | **THE INTERNET'S FAVOURITE FINDS.** (British spelling in this headline only; US English elsewhere) |
| Core promise | Trending products. Unexpected finds. Better prices. |
| Positioning | Discovery-led, budget-friendly, discount-focused, trend-aware |
| Personality | Youthful, bold, modern, energetic, trend-aware, affordable, easy to remember |

Taglines considered and not chosen: *New Drops. Better Deals.*, *Shop the Trends.*, *Discover More.*, *Stay Ahead.*

### 3.2 Product categories

| Slug | Label | Covers |
|---|---|---|
| `gadgets` | Gadgets | Useful everyday tech |
| `sneakers` | Sneakers | Sneakers and shoes |
| `watches` | Watches | Watches |
| `collectibles` | Collectibles | Action figures and collectibles |
| `fashion` | Fashion | Caps and fashion accessories |
| `lifestyle` | Lifestyle | Other viral or trending products |

### 3.3 Color system

| Token | Hex | Use |
|---|---|---|
| Pop Black | `#111111` | Dark backgrounds, headings, logo backgrounds, footer |
| Pure White | `#FFFFFF` | Page backgrounds, cards, reversed text |
| Electric Lime | `#C6F36B` | Brand accent, primary CTAs, highlights, selected states |
| Slate Grey | `#777777` | Secondary text and metadata, where contrast passes |
| Soft Grey | `#F4F5F3` | Alternate sections, product stages |
| Sale Red | `#E5484D` | Sale indicators only, used sparingly |
| Border *(derived)* | `#E4E6E1` | Hairlines, input borders |
| Muted readable *(derived)* | `#595959` | Small secondary text on light backgrounds (meets WCAG AA) |

- Balance: about 55% white, 30% black, 10% lime and 5% red. Treat this as a direction, not a pixel quota.
- Always put black text on lime and never white text on lime. Lime is an accent, not a surface for every card.
- Never use color alone to signal a discount, an error or a selected state.
- Keep the palette consistent across the website, Instagram, packaging, labels and ads.

### 3.4 Logo

- A simple, distinctive **P monogram** with a small electric-lime geometric accent, plus a clean **POPDROPS** wordmark.
- Flat, high-contrast and limited to black, white and lime. No shopping bags, stars, orbit effects, gradients or other decoration.
- **Required versions:** (1) primary combination (P + wordmark), (2) standalone P, (3) Instagram profile (P centered, circle-safe), (4) horizontal website header, (5) light version (dark mark on white), (6) dark version (white mark with a lime accent on black), (7) app icon/favicon (standalone P, no tagline).
- Use the standalone P for the favicon, app icon and Instagram profile picture, and the horizontal logo for the header and packaging. Never put the tagline inside the small icon. Keep clear space around the logo, and check legibility at 16–24 px.
- Until the final vector exists, ship an editable interim SVG and do not present it as final artwork.

### 3.5 Typography

| Use | Typeface |
|---|---|
| Logo | Custom geometric wordmark |
| Headlines | Space Grotesk 700 |
| Prices and key figures | Space Grotesk 600, tabular numerals |
| Body and UI | DM Sans 400–500 |

Load both fonts with `next/font/google` (self-hosted, `display: swap`). Avoid decorative display fonts, ultra-condensed text and gradient text. The size scale is in `popdrop's-design.md` §04.

### 3.6 Voice and messaging

The voice is current, concise, confident and easy to understand.

- **Use:** "Just dropped.", "Trending right now.", "A find worth sharing.", "Good finds. Better prices.", "Discover your next favorite."
- **Never:** exaggerated claims, fake urgency, countdown timers, fabricated scarcity, unsupported "best price" claims, invented reviews or sales counts, or comparison prices that are not substantiated.
- Claims such as "free shipping" or "limited-time deal" appear only when they are true and currently active.

### 3.7 Social media

- **Instagram:** the profile picture is the standalone P on black with a lime accent. The display name is POPDROPS. The bio reads: **Find What's Popping.** / Trending products • Fresh drops • Great deals / Discover your next favorite ↓
- **Content themes:** new drops, trending discoveries, short product demos, comparisons, real customer reviews and UGC, genuine promotions.
- Keep the logo, palette and typography consistent across posts, stories, reels and ads.

---

## 4. Market and users

| Item | Decision |
|---|---|
| Storefront | **International.** Anyone can browse, and prices show in their local currency. |
| Ship-to countries | **United States (primary), Canada, New Zealand.** Checkout accepts only addresses in these three countries. |
| Everyone else | Can browse in USD and sees an honest "We don't ship to {country} yet." message at checkout |
| Language | English (US) UI; currency and number formats follow the shopper's locale |
| Audience | Shoppers interested in online trends, gadgets, sneakers, watches, accessories, collectibles and lifestyle finds. No verified demographic assumptions. |

### Launch markets

The tax and legal notes are planning input only. Verify every one with an accountant or lawyer before launch.

| Country | Currency | Price display | Tax and legal notes |
|---|---|---|---|
| **United States** (primary) | USD | Tax-exclusive; sales tax added at checkout | Orders ship domestically from the US warehouse, so they carry no import duties. Register for sales tax in each state once its economic-nexus threshold is met. The head-office address is the origin address in Stripe Tax. |
| Canada | CAD | Tax-exclusive; GST/HST added at checkout | Orders ship across the border from the US warehouse, so duties and import taxes may apply depending on order value and product origin. Non-resident sellers must register for simplified GST/HST once taxable sales to Canadian consumers pass CAD 30,000 in 12 months. |
| New Zealand | NZD | **GST-inclusive** | Offshore sellers must register for GST (15%) once sales to NZ consumers pass NZD 60,000 in 12 months. GST then applies to goods up to NZD 1,000. |

**Later market, not in v1: Germany.** It is deferred. Adding it later needs EUR in the supported list, VAT-inclusive prices labeled "incl. VAT, plus shipping", IOSS registration through an EU intermediary, a €150 cart cap (the IOSS limit), an Impressum page, the EU 14-day withdrawal right, cookie consent, and a legal check of the checkout button wording.

**Primary user stories**

1. As a shopper, I see prices in my own currency without doing anything.
2. As a shopper, I can change my country/region if detection is wrong (VPN, travel or gifting).
3. As a shopper, I find trending items quickly through categories, collections and search.
4. As a shopper, I pay securely with a card or wallet and get a receipt by email.
5. As the owner, I add a product, change a price, mark an item sold out, refund an order or create a discount code in the Stripe Dashboard, without a developer.

---

## 5. Scope and priorities

| ID | Feature | Priority |
|---|---|---|
| F1 | Homepage with all sections from `popdrop's-design.md` §05 (reviews hidden, newsletter per F14) | P0 |
| F2 | Shop page with category, collection and sort filters | P0 |
| F3 | Collection pages: Trending, New Drops, Best Deals, Under {threshold} and each category | P0 |
| F4 | Product detail page with gallery, variant selector, key benefits and add to bag | P0 |
| F5 | Stripe-backed catalog (§7.2) | P0 |
| F6 | Automatic country detection, local-currency pricing and a country/region selector (§7.3) | P0 |
| F7 | Cart drawer with local storage persistence (§7.4) | P0 |
| F8 | Stripe Checkout with server-side price validation (§7.5) | P0 |
| F9 | Order success page (§7.6) | P0 |
| F10 | Search dialog over the catalog | P0 |
| F11 | Content pages: About, Contact, Shipping, Returns, FAQ, Privacy, Terms | P0 |
| F12 | SEO: metadata, sitemap, robots, Product JSON-LD, OG images | P0 |
| F13 | Stripe webhook for instant catalog refresh on product and price changes | P1 |
| F14 | Newsletter, once a provider is chosen; hidden until then (no fake "subscribed" message) | P1 |
| F15 | Wishlist stored in local storage | P1 |
| F16 | Manual per-currency price override via Stripe `currency_options` (§7.3) | P1 |
| F17 | Analytics with a consent banner where required | P1 |
| F18 | Automated fulfilment emails to supplier/3PL on `checkout.session.completed` | P2 |
| F19 | Real reviews (from a provider) | P2 |

---

## 6. Key flows

### 6.1 Currency detection

```text
Request ─► proxy.ts (middleware.ts before Next 16)
           │
           ├─ cookie pd_country exists? ──yes──► keep it (a manual choice always wins)
           │
           └─ no ─► read the geo header: x-vercel-ip-country (Vercel) / cf-ipcountry (Cloudflare)
                    └─ set pd_country (1 year, SameSite=Lax); missing header → "US"

Server render ─► country → currency (supported? else USD)
              ─► every price = convert(USD base) or the manual override  ─► Intl.NumberFormat
```

### 6.2 Purchase

```text
Browse/Search ─► PDP ─► pick variant ─► Add to bag (drawer opens or announces)
   ─► Checkout button ─► Server Action createCheckoutSession({ productId, qty }[])
        ├─ re-reads the catalog and currency server-side; rejects anything invalid
        ├─ country not shippable → "We don't ship to {country} yet." (no session)
        └─ stripe.checkout.sessions.create(...) ─► redirect to the Stripe-hosted Checkout
   ─► pay ─► /checkout/success?session_id=… ─► confirmation, cart cleared
   ─► cancel ─► back to the store with the bag intact
```

---

## 7. Functional requirements

### 7.1 Routes

| Route | Purpose |
|---|---|
| `/` | Homepage (F1) |
| `/shop` | All products; `?category=`, `?sort=new\|price-asc\|price-desc` |
| `/collections/[slug]` | `trending`, `new`, `deals`, `under`, and each category slug |
| `/products/[slug]` | Product detail page |
| `/checkout/success` | Order confirmation |
| `/about`, `/contact`, `/shipping`, `/returns`, `/faq`, `/privacy`, `/terms` | Content pages written in Markdown in `content/` |
| `/api/stripe/webhook` | Stripe webhook (F13) |
| `not-found`, `error` | Branded 404 and error pages |

The cart, search and mobile menu are overlays (shadcn Sheet/Dialog), not pages. Never ship a dead `href="#"`.

### 7.2 Catalog: Stripe as the CMS

**Source of truth:** active Stripe Products, each with a `default_price` in **USD**, the base currency.

| Stripe field | Storefront use |
|---|---|
| `name` | Product title |
| `description` | PDP description |
| `images` (up to 8, uploaded in the Dashboard) | Gallery; the first image is the card image |
| `marketing_features` | "Why it's good" bullet list on the PDP |
| `default_price.unit_amount` (USD, cents) | Base price |
| `active` | `false` hides the product (archive) |
| `tax_code` | Used by Stripe Tax, if enabled |

**Product metadata** (set in the Dashboard; every key is lowercase):

| Key | Required | Example | Meaning |
|---|---|---|---|
| `slug` | yes | `cloud-runner` | URL. **Variants share one slug.** |
| `category` | yes | `sneakers` | One of the six slugs in §3.2 |
| `variant` | variants only | `US 9` | Label in the size/color selector |
| `tags` | no | `trending,new,featured` | `trending`, `new` and `featured` (homepage Featured Drop; one product) drive collections |
| `compare_at_usd` | no | `3900` | Comparison price in USD cents. Shown only if it is greater than the price; must be substantiated. |
| `available` | no | `false` | Sold out: browsable but not purchasable (default `true`) |
| `sort` | no | `10` | Lower numbers appear first; the first variant by `sort` provides the PDP description and images |

**Variants are separate Stripe Products that share a `slug`.** For example, "Cloud Runner — US 9" and "Cloud Runner — US 10" are two products with `slug=cloud-runner`. This puts the size on Checkout, the receipt and the Dashboard order with no custom code, and allows per-size sold-out and per-size sales reporting. The cost is that the owner creates one product per size or color.

**"Best Deals"** is derived automatically: any product with a valid `compare_at_usd`. Its discount percentage is calculated from the final rounded local amounts and is never typed by hand.

**Caching:** the catalog is fetched server-side (auto-paginated, `expand: ['data.default_price']`) and cached under one tag, `catalog`, with a 5-minute time-based revalidation. F13 adds instant revalidation through `product.*` and `price.*` webhooks.

**Images:** product photos are uploaded to Stripe. Add Stripe's file host (`files.stripe.com`; verify the host) to `images.remotePatterns`. Brand, hero and category art lives in `public/`. Photos must be real and licensed, with no AI-generated imagery, and each asset is recorded in `image-sources.json`.

### 7.3 Multi-currency: automatic local currency

**Requirement:** a visitor sees prices in their country's currency automatically, and Stripe charges exactly that amount in that currency.

1. **Detection:** see §6.1. The country comes from the hosting edge geo header and is stored in the `pd_country` cookie. A manual selection always overrides detection.
2. **Country to currency:** a map in `lib/markets.ts`: `US → USD`, `CA → CAD`, `NZ → NZD`. Any other country uses **USD**.
3. **Supported currencies:** a single constant, `USD, CAD, NZD`, matching the launch markets (§4). Adding a currency later is a one-line change.
4. **Price calculation**, the same function for display and checkout:
   - If the Stripe Price has a manual `currency_options[cur]` (F16), use that amount.
   - Otherwise, `local = round(baseUSD × fxRate[cur] × (1 + FX_BUFFER))`.
   - **Rounding rule:** two-decimal currencies round up to a `.99` ending, and zero-decimal currencies (JPY and others) round up to a whole step such as 10. The rule is configurable per currency.
   - `FX_BUFFER` (proposed 2–3%) covers Stripe's currency-conversion fee and rate drift. This is an owner decision.
5. **Exchange rates:** fetched server-side from one provider, cached for 24 hours, and shared by display and checkout so both use the same snapshot. Candidates are open.er-api.com (about 160 currencies, attribution required), Frankfurter (ECB, about 30 currencies) and Stripe's FX Quotes API. If the provider is down, the last cached rates are used. With no rates at all, the store falls back to USD.
6. **Formatting:** `Intl.NumberFormat(locale, { style: 'currency', currency })`. Stripe amounts are in the smallest unit, and zero-decimal and special-case currencies must follow Stripe's currency list. A single `formatMoney()` handles every price on the site.
7. **Currency-sensitive copy:** "Under $25" becomes "Under {converted, rounded threshold}". Free-shipping thresholds, if they ever exist, are converted the same way.
8. **Country/region selector:** a shadcn Select in the footer and mobile menu that shows "Canada (CAD)" and similar labels, with names from `Intl.DisplayNames`. Changing the country sets the cookie through a Server Action and refreshes the route. The cart re-prices immediately.
9. **Stripe Adaptive Pricing must be off** for these sessions, through the Dashboard or a per-session setting, so Stripe does not convert a second time. The charged currency must equal the displayed currency.
10. **Tax display by market:** in NZ the displayed price includes GST (`tax_behavior: 'inclusive'`) and carries "incl. GST". Show this label only once GST is actually collected. US and CA prices are tax-exclusive (`'exclusive'`), and the cart says "Taxes calculated at checkout".

### 7.4 Cart

- A client store (React context and `localStorage`; no state library) holds only `{ productId, qty }[]`. The store never holds prices: they are always computed from the current catalog and currency.
- The drawer is a shadcn Sheet: 420–480 px wide on desktop and full width on mobile. It shows a thumbnail, name with variant, unit price, a quantity stepper (1–10), remove, and a subtotal with the note "Shipping and taxes calculated at checkout".
- Empty state: "Your bag is waiting for a good find." with a **Browse drops** button.
- The cart is hydration-safe (no SSR mismatch). Archived or sold-out items are flagged in the drawer and excluded from checkout.
- Adding an item bumps the bag count with GSAP and announces "Added to bag" in a polite live region.

### 7.5 Checkout and payments (Stripe)

**Mode:** hosted **Stripe Checkout** with a redirect. It is PCI-light (no card data touches our servers) and supports cards, Apple Pay and Google Pay, Link, and the local methods enabled in the Dashboard. Branding (logo, lime accent, Space Grotesk-like font) is set under Dashboard → Branding.

**Server Action `createCheckoutSession(items)`** must:

1. Accept only `{ productId, qty }[]`. Reject an empty cart, more than 20 lines, a non-integer quantity or a quantity outside 1–10.
2. Re-read the catalog server-side. Reject inactive, unknown or `available=false` products.
3. Resolve the currency from the `pd_country` cookie on the server and **recompute every amount** with the §7.3 function. Never trust prices from the client.
4. Block the session if the country is not in the ship-to list, and show "We don't ship to {country} yet."
5. Create the session:
   - `mode: 'payment'` and `currency`
   - `line_items[].price_data = { currency, unit_amount, product: <stripe product id>, tax_behavior }`, where `tax_behavior` is `inclusive` for NZ and `exclusive` for US/CA
   - `shipping_address_collection.allowed_countries = [country]`
   - `shipping_options` built from active Stripe **Shipping Rates** whose metadata `countries` includes the country (or `*`), converted to the session currency
   - `allow_promotion_codes: true`, so discount codes are managed in the Dashboard
   - `automatic_tax: { enabled }` (§15)
   - `phone_number_collection` (useful for couriers)
   - `custom_text` with a delivery-time note and "Import duties may apply" for international orders, using only true statements
   - `success_url: /checkout/success?session_id={CHECKOUT_SESSION_ID}` and `cancel_url: /?bag=open`
6. Redirect to `session.url`.

**Webhook** (`/api/stripe/webhook`): verify the signature against the raw body with `STRIPE_WEBHOOK_SECRET` and handle events idempotently. Events:

- v1 (F13): `product.created/updated/deleted` and `price.*`, which call `revalidateTag('catalog')`.
- P2 (F18): `checkout.session.completed` and `checkout.session.async_payment_succeeded/failed` for fulfilment automation.

**Stripe objects the owner manages:** Products, Prices, Shipping Rates (amounts in USD, metadata `countries`), Coupons and Promotion Codes (prefer `percent_off`, because `amount_off` is tied to one currency), Tax settings, Branding, Customer emails.

### 7.6 After purchase

- `/checkout/success` retrieves the session server-side (`expand: ['line_items']`) and shows the items, total in the paid currency, the shipping address and the email used. It handles three states: `paid`, processing (delayed payment methods) and an invalid or missing session.
- The cart is cleared on the client after a valid session.
- Receipts come from Stripe's customer emails (enable successful-payment and refund emails). The owner gets a notification for each successful payment (Dashboard → notification settings).
- Refunds, order lookup and customer support all happen in the Stripe Dashboard.

### 7.7 Search and filtering

- Search dialog: autofocus, a labeled input, debounced matching on name, category and tags, a result count, an empty state, product links and Escape to close (focus returns to the trigger). It runs client-side over the cached catalog; the catalog is small enough.
- Shop filters are URL search params (shareable, back-button safe) and expose `aria-pressed` or selected state.

### 7.8 Content pages

Markdown files in `content/` are rendered through one dynamic route. Policy pages (shipping, returns, privacy, terms) must reflect real, confirmed policies. Until a policy exists, its page says "Policy coming before launch" and no invented terms appear.

---

## 8. Operations without an admin panel

| Task | Where | How |
|---|---|---|
| Add or edit a product | Stripe → Product catalog | Name, description, images, USD price, metadata (§7.2) |
| Add sizes or colors | Stripe | One product per variant with the same `slug` and a `variant` label |
| Mark sold out | Stripe | Set metadata `available=false` |
| Remove a product | Stripe | Archive the product |
| Put on sale | Stripe | Lower the price and set a substantiated `compare_at_usd` |
| Feature on the homepage | Stripe | Add `featured` or `trending` to `tags` |
| Set a fixed price in one currency | Stripe | Price → add a currency option (F16) |
| Create a discount code | Stripe → Coupons → Promotion code | Shoppers enter it in Checkout |
| Change shipping prices | Stripe → Shipping rates | Amount in USD, metadata `countries` |
| View and fulfil orders | Stripe → Payments, then the US warehouse | Line items include the variant name and shipping address |
| Refund | Stripe → Payment → Refund | Stripe emails the customer |
| Edit policies or About copy | `content/*.md` | Needs a code change and deploy |
| Add a currency or market | `lib/markets.ts` | Needs a code change and deploy |

Changes appear on the site within 5 minutes, or instantly once F13 is live.

---

## 9. Technology and architecture

### 9.1 Stack

| Layer | Choice |
|---|---|
| Framework | **Next.js** (latest stable, App Router, TypeScript, React Server Components, Server Actions) |
| Styling | **Tailwind CSS v4** (CSS-first `@theme` tokens) |
| Components | **shadcn/ui** (Radix-based) and Lucide icons |
| Animation | **GSAP** with `@gsap/react` (`useGSAP`), ScrollTrigger and SplitText (all GSAP plugins are free) |
| Payments and catalog | **Stripe** (Node SDK on the server only; hosted Checkout, so no client Stripe.js is needed) |
| Fonts | `next/font/google`: Space Grotesk, DM Sans |
| Hosting | Vercel (assumed for the `x-vercel-ip-country` geo header; Cloudflare works through `cf-ipcountry`) |
| Database | **None in v1.** Stripe holds the catalog and orders; the browser holds the cart. |

### 9.2 Structure

```text
app/
  layout.tsx                 fonts, metadata, header/footer shell, cart provider
  page.tsx                   homepage
  globals.css                Tailwind v4 + brand tokens + shadcn variables
  shop/page.tsx
  collections/[slug]/page.tsx
  products/[slug]/page.tsx
  checkout/success/page.tsx
  [page]/page.tsx            content pages from content/*.md
  actions.ts                 createCheckoutSession, setCountry
  api/stripe/webhook/route.ts
  sitemap.ts  robots.ts  not-found.tsx  error.tsx
proxy.ts                     geo → pd_country cookie
components/
  ui/                        shadcn components (generated)
  brand/  layout/  home/  commerce/
lib/
  stripe.ts                  server-only Stripe client
  catalog.ts                 Stripe → Product mapping, grouping variants by slug, cache
  markets.ts                 countries, currencies, FX, convert(), formatMoney()
  markets.test.ts            money conversion, rounding and formatting checks
  cart.tsx                   cart context + localStorage
content/                     about.md, shipping.md, returns.md, faq.md, privacy.md, terms.md
public/brand/ public/home/   logo SVGs, hero/category art, image-sources.json
```

### 9.3 Environment variables

| Name | Where | Notes |
|---|---|---|
| `STRIPE_SECRET_KEY` | server | `sk_test_…` until launch, then `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | server | From the webhook endpoint (F13) |
| `NEXT_PUBLIC_SITE_URL` | both | Used for success/cancel URLs, canonical URLs and sitemap |
| `FX_API_URL` | server | Exchange-rate provider endpoint (§7.3) |

Never commit secrets. Keep `.env.local` in `.gitignore` and maintain a `.env.example` with placeholders.

---

## 10. Design system implementation

The Tailwind v4 and shadcn tokens in `app/globals.css`:

```css
@import "tailwindcss";
@import "tw-animate-css";

:root {
  --radius: 0.75rem;               /* 12px small surfaces */
  --background: #ffffff;
  --foreground: #111111;
  --primary: #c6f36b;              /* Electric Lime: CTAs, active states */
  --primary-foreground: #111111;   /* black on lime, never white */
  --secondary: #111111;
  --secondary-foreground: #ffffff;
  --muted: #f4f5f3;                /* Soft Grey: product stages */
  --muted-foreground: #595959;
  --accent: #f4f5f3;
  --accent-foreground: #111111;
  --destructive: #e5484d;          /* Sale Red: price badges only */
  --border: #e4e6e1;
  --input: #e4e6e1;
  --ring: #111111;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  /* …remaining shadcn mappings… */
  --color-pop-black: #111111;
  --color-pop-lime: #c6f36b;
  --color-pop-slate: #777777;
  --color-pop-soft: #f4f5f3;
  --color-pop-sale: #e5484d;
  --font-display: var(--font-space-grotesk);
  --font-sans: var(--font-dm-sans);
}
```

**shadcn components:** Button (lime primary, black secondary, outline), Sheet (cart, mobile menu), Dialog (search, quick view), Select (country/region), Badge (Just dropped, Sale), Input, Accordion (PDP details, FAQ), Separator, Skeleton, Sonner (toasts). Restyle them to the brand; default shadcn styling must not show through (`popdrop's-design.md` §11 quality gate).

**Layout:** maximum width 1440 px; a 12/8/4-column grid; section spacing of 96–120 px on desktop and 48–64 px on mobile; 52–56 px CTAs; tap targets of at least 44 px. Full details are in `popdrop's-design.md` §04 and §09.

---

## 11. Motion (GSAP)

Motion supports the products; it never gates content. Simple hovers and color changes use Tailwind/CSS transitions. GSAP handles sequences, scroll and pointer effects. shadcn overlays keep their built-in `tw-animate-css` transitions.

| Interaction | GSAP implementation | Spec |
|---|---|---|
| Hero copy entrance | `useGSAP` timeline + SplitText (lines) | 450–650 ms, y 16–24 px → 0, 60–90 ms stagger |
| Hero products entrance | Same timeline, after the copy | 650–850 ms, y 20 px, scale 0.96 → 1 |
| Product float | `gsap.to` yoyo, repeat −1 | 8–12 s, 6–12 px, rotation ≤ 2°, staggered |
| Pointer tilt (hero stage) | `gsap.quickTo` on rotateX/Y; no React state | ±4°, fine pointer only, resets on leave |
| Scroll parallax | ScrollTrigger `scrub` | ≤ 20–40 px, desktop only, no scroll hijack |
| Section reveal | ScrollTrigger `once: true`, batched | 400–550 ms, opacity + y 12–20 px |
| Marquee | Looping timeline with a pause button | 28–40 s per loop |
| Add to bag | Short scale bump on the bag count | 180–300 ms |

**Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` for entrances and `cubic-bezier(0.2, 0.7, 0.2, 1)` for interactions (as GSAP `CustomEase`, or the closest `power3.out` / `power2.out`).

**Rules:**

- Wrap all motion in `gsap.matchMedia()`. Under `(prefers-reduced-motion: reduce)` render the final state immediately and disable float, parallax, tilt and marquee movement. Tilt and parallax are enabled only for `(pointer: fine) and (min-width: 1024px)`.
- Server HTML is complete and visible without JavaScript. Hide content for an entrance only after hydration, never with CSS alone, so the LCP and the H1 are never delayed.
- Animate only transforms and opacity. Use nested wrappers so placement, float and tilt never fight over one `transform`.
- Clean up through `useGSAP` scope; there are no global ScrollTriggers left after a route change.

---

## 12. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Core Web Vitals at the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Lighthouse mobile ≥ 90 on a production build. GSAP and SplitText load only in client components that need them. Hero image has `priority`; everything below the fold is lazy-loaded. |
| Accessibility | WCAG 2.2 AA: a skip link, one H1, landmarks, visible focus, keyboard-operable everything, focus-trapped dialogs that close with Escape, live-region announcements for cart changes, alt text and 44 px targets |
| SEO | Title `POPDROPS \| Find What's Popping.`, per-page metadata, OG images, `sitemap.ts`, `robots.ts`, and Product JSON-LD whose `offers.price` and `priceCurrency` match the rendered price. Canonical URLs only once the domain is final; `noindex` on preview deployments. |
| Security | Stripe key server-only (`import 'server-only'`). All amounts computed server-side. Webhook signature verified. Inputs validated in the Server Action. Security headers (CSP, HSTS, `X-Content-Type-Options`). Rate limit on the checkout action through the hosting firewall (P1). |
| Privacy | `pd_country` is a functional cookie. Analytics or marketing cookies need consent in the EU, UK and similar regions (F17). The privacy policy lists Stripe as payment processor. |
| Reliability | If Stripe or the FX provider is unreachable, the store serves the cached catalog and rates. Checkout errors show a clear retry message; carts are never silently lost. |
| Quality | `lint`, `typecheck` and `build` pass. `lib/markets.test.ts` covers conversion, rounding (including zero-decimal currencies), formatting and the USD fallback. No console errors or hydration warnings. |

---

## 13. Success metrics

Track these from launch. Targets are set after a 4-week baseline, and no target numbers are invented before then.

- Visit-to-order conversion rate, overall and per currency
- Checkout completion: completed vs. expired Stripe Checkout sessions
- Average order value (normalized to USD)
- Share of orders paid in a non-USD currency
- Refund rate and reasons
- Core Web Vitals (field data)

---

## 14. Compliance and launch checklist

**Brand and legal**

1. Confirm the `.com` domain and variants.
2. Run trademark searches for POPDROPS and similar names in every launch market: USPTO (US), CIPO (Canada) and IPONZ (New Zealand).
3. Check business-registration requirements where the business is formed.
4. Check handles on Instagram, TikTok, Facebook and X.
5. Get legal advice before final registration or launch.

**Commerce**

6. Activate the Stripe account (business details, bank). Confirm the account country and settlement currency (assumed US and USD).
7. Set up tax for each launch market (§4): US state sales-tax nexus, Canada simplified GST/HST, and NZ offshore GST. Enable Stripe Tax and add each registration in Stripe as it happens.
8. Orders ship from the US warehouse. US orders are domestic. For Canada and New Zealand, decide between duties-unpaid (DAP, disclosed at checkout and on the Shipping page) and duties-paid.
9. Write real shipping, returns, privacy and terms pages.
10. Confirm sourcing, product authenticity, delivery times and support channels per market.
11. Use real, licensed product photography only, recorded in `image-sources.json`.

**Go-live**

12. Run the full test-mode QA (§17), then switch to live keys and a live webhook endpoint.
13. Place one real low-value live order, refund it, and confirm the receipt and refund emails arrive.

---

## 15. Open decisions (owner)

| # | Decision | Proposed default |
|---|---|---|
| D1 | Ship-to countries at launch | **Decided:** US (primary), Canada, New Zealand. Germany deferred (§4). |
| D2 | Supported currencies | **Decided:** USD, CAD, NZD (everyone else sees USD) |
| D3 | FX buffer and rounding style | 2–3% buffer; `.99` endings; whole steps for zero-decimal currencies |
| D4 | FX rate provider | open.er-api.com (broad coverage, free with attribution) |
| D5 | Stripe Tax setup | On; US/CA tax-exclusive, NZ tax-inclusive; registrations per §4 |
| D6 | Shipping rates per country or zone | Owner sets them in Stripe Shipping Rates |
| D7 | Newsletter provider | Section hidden until chosen |
| D8 | Hosting | Vercel |
| D9 | Stripe account country and settlement currency | US / USD |
| D10 | Analytics tool | Vercel Analytics (cookieless) first |
| D11 | Ship-from location | **Decided:** US warehouse |
| D12 | Head-office address | **Owner to provide.** Needed for Stripe account activation, the Stripe Tax origin address, the Contact page, the privacy policy and the returns address. |

---

## 16. Milestones

| # | Milestone | Done when |
|---|---|---|
| M0 | Setup | Next.js, Tailwind v4, shadcn, fonts, tokens, interim logo SVG, Stripe test account and env vars are in place |
| M1 | Catalog | Test products in Stripe render on shop, collection and PDP pages; variants are grouped by slug; search works |
| M2 | Markets | Geo detection, country selector, conversion and formatting work; `markets.test.ts` passes |
| M3 | Cart and checkout | The drawer, Server Action, Stripe Checkout and success page work end to end in test mode |
| M4 | Homepage and motion | All homepage sections and GSAP motion are done, with reduced-motion handling |
| M5 | Content, SEO, accessibility, performance | Policy pages, metadata, sitemap, accessibility pass and Lighthouse run are complete |
| M6 | Launch | The §14 checklist is cleared and the site runs on live keys |

---

## 17. Acceptance criteria

- [ ] With geo country `US`, `CA` and `NZ`, every price (card, PDP, cart, Stripe Checkout) shows in USD, CAD and NZD respectively, and the Checkout total equals the cart subtotal plus shipping and any exclusive tax.
- [ ] NZ prices are tax-inclusive and labeled once GST is collected; US and CA prices are tax-exclusive.
- [ ] Any other country (for example `DE` or `JP`), or a missing geo header, shows USD.
- [ ] A manual country choice persists across reloads, overrides geo detection and re-prices the open cart.
- [ ] A tampered request (unknown product, archived product, `available=false`, qty 0 or 999, or a forged price) is rejected server-side.
- [ ] A country outside the ship-to list cannot start Checkout and sees an honest message.
- [ ] In test mode, card `4242 4242 4242 4242` completes and lands on the success page; the cart is cleared; the Dashboard order shows the variant name and shipping address.
- [ ] A 3-D Secure test card completes the authentication flow; a declined test card shows Stripe's error and creates no paid order.
- [ ] A promotion code created in the Dashboard applies in Checkout.
- [ ] Archiving a product or setting `available=false` in Stripe updates the store within 5 minutes (instantly once F13 is live).
- [ ] The comparison price shows only when it is greater than the price, and the discount percentage matches the displayed rounded amounts.
- [ ] Under reduced motion, no float, parallax, tilt or marquee runs, and all content is visible.
- [ ] Keyboard-only users can browse, search, add to bag and reach Checkout.
- [ ] `lint`, `typecheck`, `build` and `markets.test.ts` pass, with no console errors in the tested flows.
- [ ] No fake reviews, urgency, scarcity, shipping promises or unsubstantiated comparison prices appear anywhere.

---

## 18. Current decisions

| Area | Decision |
|---|---|
| Brand name | **POPDROPS** |
| Store concept | Viral and trending multi-category products |
| Positioning | Budget-friendly, discount-focused, discovery-led |
| Tagline / supporting line | **Find What's Popping.** / The Internet's Best Finds. |
| Colors | `#111111`, `#FFFFFF`, `#C6F36B` primary; `#777777`, `#F4F5F3` secondary; `#E5484D` sale |
| Logo | Minimal P monogram + POPDROPS wordmark |
| Typography | Space Grotesk + DM Sans |
| Style | Minimal, bold, modern, high-contrast |
| Market | US (primary), Canada, New Zealand; automatic local currency (USD, CAD, NZD); everyone else browses in USD |
| Stack | Next.js · Tailwind CSS v4 · shadcn/ui · GSAP |
| Fulfilment | US warehouse; head-office address to be provided |
| Payments | Stripe Checkout (hosted) |
| Catalog and orders | Stripe Dashboard (no admin panel, no database) |
