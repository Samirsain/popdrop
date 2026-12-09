# Local Currency Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every visitor sees the whole store in their country's currency and pays exactly that amount through Stripe.

**Architecture:**
- One pure pricing module (`lib/markets.ts`) turns USD cents into a `Pricing`-scoped local amount.
- A server-only rates module fetches USD rates once a day.
- `proxy.ts` stores the visitor's country in a cookie.
- The storefront layout passes the country and rates into `StoreProvider`, so the first render is already local.
- Checkout recomputes amounts on the server with the same helpers.

**Tech Stack:** Next.js 16.3 (no `next.config`, classic `fetch` caching), React 19, Stripe Checkout over REST, and Node 24's built-in test runner, which strips TypeScript types without an extra package.

**Spec:** `docs/superpowers/specs/2026-12-09-local-currency-design.md`

## Global Constraints

- Prices stay stored in USD cents in `lib/catalog.ts`.
- The displayed price is the charged price.
- Non-USD prices round to a whole unit of the currency. USD keeps its cents.
- The percentage off is computed from USD values.
- An unknown country, a currency with no rate, or a currency Stripe cannot charge falls back to `US` / `USD`.
- Rates come from `https://open.er-api.com/v6/latest/USD`, cached for 86,400 seconds, with a footer credit: "Exchange rates by ExchangeRate-API", linked to `https://www.exchangerate-api.com`.
- The country cookie is `pd_country`, lasts one year, uses `sameSite=lax`, and is readable by the client.
- No new dependencies.

## Review Focus

1. A stale or garbage `pd_country` cookie, or an old saved `market` in localStorage, should give US/USD and never crash. Task 1 test `pricing falls back`.
2. If the rates API is down on a cold start, every page and the checkout should both be USD, never mixed. Task 2: `getRates` returns `{ USD: 1 }` on failure, and Task 1 test `missing rate falls back`.
3. Zero-decimal and three-decimal currencies should send Stripe the right minor units: JPY ¥13,650 sends 13650, and KWD 30 sends 30000. Task 1 test `stripeAmount`.
4. A demo receipt saved before this change, with `market: "US"` and no `currency`, should still render. Task 3: validation defaults `currency` to the market's currency.
5. If the rate changed between viewing the bag and checking out, Stripe should receive the server's recomputed amount, and the checkout page should show that same amount before payment. Task 4 re-describes lines on the server.

---

### Task 1: Pricing core

**Files:**
- Create: `lib/countries.ts`. It holds a country-to-currency map limited to currencies Stripe presents for US accounts. Take the list from `https://docs.stripe.com/currencies`. Exclude sanctioned countries: CU, IR, KP, SY, RU, BY.
- Rewrite: `lib/markets.ts`
- Create: `scripts/markets.test.mjs`
- Modify: `package.json`. Add `"test": "node --test scripts/"`.

**Interfaces (produced):**
- `type Market = string`, which is an ISO 3166 alpha-2 code.
- `type Rates = Record<string, number>`, giving units per 1 USD.
- `type Pricing = { market: Market; currency: string; rate: number; locale: string }`
- `isMarket(input: unknown): input is Market`
- `pricing(market: unknown, rates: Rates): Pricing`. It returns `{ market: "US", currency: "USD", rate: 1, locale: "en-US" }` when the market is unknown or `rates[currency]` is missing.
- `localPrice(usdCents: number, p: Pricing): number` returns hundredths of the local unit. USD gives `usdCents`; anything else gives `Math.round(usdCents / 100 * p.rate) * 100`.
- `formatPrice(amount: number, p: Pricing): string` uses `Intl.NumberFormat(p.locale, { style: "currency", currency })`. Non-USD amounts get `maximumFractionDigits: 0`.
- `stripeAmount(amount: number, currency: string): number`. Stripe zero-decimal currencies divide by 100. BHD, JOD, KWD, OMR and TND multiply by 10. Everything else is unchanged.
- `marketList: { code: Market; name: string; currency: string }[]` is sorted by name. Names come from `Intl.DisplayNames(["en"], { type: "region" })`.

- [ ] **Step 1: Write `scripts/markets.test.mjs`.** It imports `../lib/markets.ts` and asserts:
  - `localPrice(11550, pricing("US", r))` is `11550`.
  - With `r = { USD: 1, EUR: 0.92, JPY: 150, KWD: 0.31 }`:
    - `localPrice(9100, pricing("DE", r))` is `8400`.
    - `localPrice(9100, pricing("JP", r))` is `1365000`.
  - `stripeAmount(1365000, "JPY")` is `13650`, `stripeAmount(8400, "EUR")` is `8400`, and `stripeAmount(3000, "KWD")` is `30000`.
  - `pricing("ZZ", r).currency` is `"USD"`. This is the test `pricing falls back`.
  - `pricing("GB", r).currency` is `"USD"` because GBP has no rate. This is the test `missing rate falls back`.
  - `formatPrice(8400, pricing("DE", r))` contains `84` and does not contain `,00` or `.00`.
  - `marketList` contains `{ code: "IN", currency: "INR" }`, and contains no `RU`.
- [ ] **Step 2:** `npm test` fails because the exports are missing.
- [ ] **Step 3:** Implement `lib/countries.ts` and `lib/markets.ts` as specified.
- [ ] **Step 4:** `npm test` passes, and `npm run typecheck` is clean apart from callers. Callers are fixed in Task 3.

### Task 2: Rates, detection and provider

**Files:**
- Create: `lib/rates.ts`
- Modify: `proxy.ts`
- Modify: `app/(storefront)/layout.tsx`
- Modify: `components/store-context.tsx`
- Modify: `components/header.tsx`. Change `RegionSelect` to use `marketList` and add the rates credit line.
- Modify: `components/footer.tsx`, if the credit line belongs there.

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `getRates(): Promise<Rates>`, which is server-only. It calls `fetch(url, { next: { revalidate: 86400 } })` and keeps only currencies used in `lib/countries.ts` plus USD. Any failure returns `{ USD: 1 }`.
  - `countryCookie = "pd_country"`, exported from `lib/markets.ts`.
  - `StoreProvider({ country, rates, children })`
  - `useStore()` gains `pricing: Pricing` and keeps `market: Market`.
  - `setMarket(code)` writes the cookie and updates state.

- [ ] **Step 1: Proxy.** When `pd_country` is missing, set it from `x-vercel-ip-country`, else `cf-ipcountry`, else `US`.
  - Widen the matcher to every page except `_next`, `api` and files with an extension.
  - Keep the Supabase refresh limited to `/account` and `/checkout`.
- [ ] **Step 2: Layout.** Await `cookies()` and `getRates()`, then pass `country` and `rates` to `StoreProvider`. This makes storefront routes dynamic, which is accepted.
- [ ] **Step 3: Store.**
  - Drop `market` from the persisted localStorage shape; old values are ignored.
  - The market state starts from the `country` prop.
  - Compute `pricing = pricing(market, rates)`.
  - Add `currency?: string` to `DemoReceipt`. When it's missing, use `pricing(receipt.market, { [currencyOf]: 1 })`.
- [ ] **Step 4: Region select and credit.** The region select lists `marketList` as `Name (CUR)`. Add the rates credit line in the footer.
- [ ] **Step 5: Check by hand.** In the dev server, with the cookie `pd_country=JP`, `/shop` shows yen in the server HTML. Check this with `curl -b "pd_country=JP"` and grep for `¥`.

### Task 3: Every price on screen

**Files:**
- Modify: `components/product-card.tsx`
- Modify: `components/header.tsx` (bag)
- Modify: `components/checkout.tsx`
- Modify: `components/search-panel.tsx`
- Modify: `components/order-confirmation.tsx`
- Modify: `lib/bag.ts`
- Modify: `lib/admin-orders.ts`
- Modify: `app/(storefront)/checkout/success/page.tsx`

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces: `describeLine(line: BagLine, p: Pricing)`, with `total` and `retail` in local amounts.

- [ ] **Step 1:** Replace every `localPrice(x, market)` with `localPrice(x, pricing)` and every `formatPrice(y, market)` with `formatPrice(y, pricing)`. Replace each `markets[market].currency` with `pricing.currency`.
- [ ] **Step 2: Receipts.**
  - The order confirmation formats a demo receipt with the receipt's own currency, not the visitor's current one.
  - The success page finds the market by `order.country` and formats with `order.currency`.
- [ ] **Step 3: Admin.** Admin sample orders use `pricing(country, sampleRates)`. Move the old sample rates there: CAD 1.38 and NZD 1.68.
- [ ] **Step 4:** `npm run typecheck` and `npm run lint` are clean.

### Task 4: Checkout charges the shown amount

**Files:**
- Modify: `app/(storefront)/checkout/actions.ts`
- Modify: `lib/stripe-checkout.ts`

- [ ] **Step 1: The action.** `placeOrder` validates `isMarket(market)`, then builds `const p = pricing(market, await getRates())`.
  - Lines are described with `p`.
  - The demo receipt stores `market: p.market` and `currency: p.currency`.
- [ ] **Step 2: Stripe.** `startStripeCheckout(key, origin, bag, p, attempt, customer)` sends:
  - `currency = p.currency.toLowerCase()`
  - `unit_amount = stripeAmount(localPrice(price, p), p.currency)`
  - `allowed_countries[0] = p.market`
  - Adaptive pricing stays disabled.
- [ ] **Step 3: Verify.**
  - `npm test`, `npm run lint`, `npm run typecheck` and `npm run build` all pass.
  - With Playwright, set the cookies `pd_country` = `DE`, `JP` and `IN`. In each case:
    - The shop, product, bag and checkout pages show the same currency.
    - The demo order total equals the bag subtotal.
    - The confirmation page shows that currency.
  - With `pd_country=ZZ`, everything shows USD.
