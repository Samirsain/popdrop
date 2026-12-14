# Christmas Edit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A swappable festival layer: 12 Christmas picks at an extra 20% off (stacked on 30%), a homepage band with a hand-drawn Santa and a live countdown, and `/collections/christmas`, all switching off by themselves at the end time.

**Architecture:** `lib/festival.ts` holds the festival config and the price rule. The server decides whether the sale is on (`festivalOn()`) and carries that as `Pricing.festive`. Every price read goes through `productPrice(product, pricing)`, so the shown price is the charged price. UI pieces read `festivalOn()` on the server and render nothing once it's false.

**Tech Stack:** Next.js 16.3.4 (App Router, webpack), React 19, TypeScript, plain CSS in `app/globals.css`, and Node 24 `node --test` for unit tests.

**Spec:** `docs/superpowers/specs/2026-12-14-christmas-edit-design.md`

## Global Constraints

- End time: `2026-12-25T23:59:59+05:30` (25 Dec, 23:59 IST). The sale is on while `now <= end`.
- Extra off: 20, applied to the 30%-off price as `Math.round(price * 80 / 100)` in USD cents, before currency conversion.
- Picks (exact slugs): `stussy-8-ball-hoodie`, `fear-of-god-essentials-90s-hoodie`, `carhartt-wip-hooded-sweatshirt-jacket`, `skims-teddy-boxy-zip-up-jacket`, `bardot-petro-cropped-faux-fur-jacket`, `new-balance-9060`, `adidas-samba-og`, `ugg-tasman-ii-men`, `timberland-premium-6-inch-waterproof-boot`, `casio-g-shock-ga2100-1a1`, `timex-waterbury-classic-moon-phase`, `fossil-carlie-mini-28mm`.
- The visitor's clock never decides a price; only the server's `festivalOn()` does.
- No new dependency, and no AI or stock imagery. Santa is inline SVG.
- Festival colours stay inside `.xmas-*` scopes: cranberry `#B3121F`, deep red `#8E0E18`, pine `#1E4D3A`, snow `#F6F1E7`, gold `#D9A441`. Gold is only for decoration and large text, never small text on red.
- Text contrast is 4.5:1 or better. `prefers-reduced-motion` stops the snow and the scooter bob; the countdown still ticks.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (AGENTS.md).
- Work on branch `christmas-edit`, created from `main` before Task 1. Commit only when the owner has asked for commits.

## Review Focus

1. **A bag held across the end time.** After 25 Dec 23:59 IST, checkout must charge the 30% price and the page must stop showing 44%. The countdown calls `router.refresh()` at zero so the drawer updates. Test: `productPrice` with `festivalOn(end + 1000)` returns the base price (Task 1).
2. **Non-USD currencies.** The festival price is worked out in USD cents first, then converted and rounded as today, in INR and in zero-decimal JPY. Test in Task 1.
3. **Sort and Under $100 during the sale.** `new-balance-9060` ($111.99 → $89.59) appears in Under $100 only while the sale is on, and the price sorts use the sale price. Test in Task 1.
4. **An expired edit URL.** After the end, `/collections/christmas` returns 404, not an empty grid, and the home band is gone. Manual check in Task 5, with a temporary end time in the past.
5. **A forgotten price read.** A raw `localPrice(x.price, …)` would show or charge the wrong amount. The grep check in Task 2 must find none.

---

### Task 1: Festival config and price rule

**Files:**
- Create: `lib/festival.ts`
- Modify: `tsconfig.json`: add `"allowImportingTsExtensions": true` to compilerOptions, so lib files can import `./festival.ts` and still load under `node --test`.
- Modify: `lib/markets.ts`: the `Pricing` type, the `usd` constant, `pricing()`, and the new `productPrice`.
- Modify: `lib/catalog.ts:463-467` (`discountPercent`, `savings`), `:531-548` (`collectionProducts`, `collectionTitles`), `:560-566` (`sortProducts`).
- Test: `scripts/festival.test.mjs`

**Interfaces:**
- Produces, in `lib/festival.ts`. It has no value imports, only `import type { Product } from "./catalog"`:
  - `festival: { slug: "christmas"; name: "Christmas"; title: string; tag: string; ends: number; extraOff: 20; picks: readonly string[] }`, with `tag` = `"Christmas +20%"` and `title` = `"The Christmas edit."`
  - `festivalOn(now?: number): boolean`, defaulting to `Date.now()`
  - `inFestival(slug: string): boolean`
  - `salePrice(product: Pick<Product, "slug" | "price">, festive: boolean): number`, in USD cents
- Produces, in `lib/markets.ts` (it imports `./festival.ts`):
  - `Pricing` gains `festive: boolean`, and `pricing(market: unknown, rates: Rates, festive = false): Pricing`
  - `productPrice(product: Pick<Product, "slug" | "price">, p: Pricing): number`, equal to `localPrice(salePrice(product, p.festive), p)`
- Produces, in `lib/catalog.ts` (it imports `./festival.ts`):
  - `discountPercent(product: Product, festive = false)` and `savings(product: Product, festive = false)`
  - `collectionProducts(collection: string, catalog = shopProducts, festive = festivalOn())`, with a new `"christmas"` case that returns the products whose slug is in `festival.picks`, in pick order
  - `collectionTitles.christmas = festival.title`
  - `sortProducts` price and savings sorts use `festivalOn()`

- [ ] **Step 1: Write the failing tests in `scripts/festival.test.mjs`**

```js
// Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { collectionProducts, discountPercent, products } from "../lib/catalog.ts";
import { festival, festivalOn, salePrice } from "../lib/festival.ts";
import { pricing, productPrice } from "../lib/markets.ts";

const nb = products.find((p) => p.slug === "new-balance-9060");
const other = products.find((p) => p.slug === "nike-air-force-1-07");
const rates = { USD: 1, INR: 92.67, JPY: 150 };

test("every pick is a real product, twelve in all", () => {
  assert.equal(festival.picks.length, 12);
  for (const slug of festival.picks) assert.ok(products.some((p) => p.slug === slug), slug);
});
test("picks take an extra 20% only while festive", () => {
  assert.equal(nb.price, 11199);
  assert.equal(salePrice(nb, true), 8959);
  assert.equal(salePrice(nb, false), 11199);
  assert.equal(salePrice(other, true), other.price);
  assert.equal(discountPercent(nb, true), 44);
  assert.equal(discountPercent(nb, false), 30);
});
test("the sale ends at 25 Dec 23:59:59 IST", () => {
  const end = Date.parse("2026-12-25T23:59:59+05:30");
  assert.equal(festivalOn(end), true);
  assert.equal(festivalOn(end + 1000), false);
  assert.equal(productPrice(nb, pricing("US", rates, festivalOn(end + 1000))), 11199);
});
test("the festival price converts after the discount", () => {
  assert.equal(productPrice(nb, pricing("IN", rates, true)), 830200);
  assert.equal(productPrice(nb, pricing("JP", rates, true)), 1343900);
  assert.equal(pricing("US", rates).festive, false);
});
test("the edit and Under $100 follow the sale", () => {
  assert.deepEqual(collectionProducts("christmas").map((p) => p.slug), [...festival.picks]);
  assert.ok(collectionProducts("under", undefined, true).some((p) => p.slug === "new-balance-9060"));
  assert.ok(!collectionProducts("under", undefined, false).some((p) => p.slug === "new-balance-9060"));
});
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test scripts/festival.test.mjs`
Expected: FAIL, with `Cannot find module '…/lib/festival.ts'`

- [ ] **Step 3: Implement Task 1's Interfaces in `lib/festival.ts`, `lib/markets.ts`, `lib/catalog.ts` and `tsconfig.json`**

`usd` in markets.ts gets `festive: false`, and `pricing()` sets `festive` on every branch it returns. `sortProducts` and the `deals` and `under` cases compare with `salePrice(p, festive)` or `savings(p, festive)`.

- [ ] **Step 4: Run all the tests and see them pass**

Run: `npm test`
Expected: all suites pass, including the existing markets, interests, delivery and reviews suites.

- [ ] **Step 5: Typecheck**

Run: `npm run typecheck`
Expected: errors only at callers of `pricing()` and `Pricing`, which Task 2 fixes. If a `.ts` import error shows up, fix the tsconfig first.

---

### Task 2: Every price reads the festival price

**Files:**
- Modify: `components/store-context.tsx:124,197`: a new `festive: boolean` prop, and `pricingFor(market, rates, festive)`.
- Modify: `app/(storefront)/layout.tsx`: pass `festive={festivalOn()}` to `StoreProvider`.
- Modify: `components/product-card.tsx:41-58,140`: `Price`, `Savings` and the `OutfitPurchase` total.
- Modify: `components/picked-for-you.tsx:41`, `components/search-panel.tsx:92`, `lib/bag.ts:28`, `lib/stripe-checkout.ts:52`, `lib/admin-orders.ts:60`.
- Modify: `app/(storefront)/checkout/actions.ts:26`: `pricing(market, await getRates(), festivalOn())`.
- Modify: `app/globals.css`: `.price-festive`.

**Interfaces:**
- Consumes from Task 1: `productPrice`, `Pricing.festive`, `discountPercent(p, festive)`, `savings(p, festive)`, `festivalOn`, `inFestival` and `festival.tag`.
- Produces: `Price` renders `<span className="price-festive">{festival.tag}</span>` when `pricing.festive && inFestival(product.slug)`.

- [ ] **Step 1: Replace each `localPrice(<product>.price, pricing)` with `productPrice(<product>, pricing)`.** Also pass `pricing.festive` to `discountPercent` and `savings` in `Price` and `Savings`. The `retail` line in `bag.ts` stays on `compareAt`.

- [ ] **Step 2: Add the tag in `Price` and its CSS.** It's a small pill after the "% off" pill: snow `#F6F1E7` text on cranberry `#B3121F`, the same size as `.price-off`.

- [ ] **Step 3: Check that no raw price read is left**

Run: `grep -rnE "localPrice\([a-zA-Z.]*\.price\b" app components lib`
Expected: no output.

- [ ] **Step 4: Typecheck, lint and run the tests**

Run: `npm run typecheck; npm run lint; npm test`
Expected: all three clean.

---

### Task 3: The Christmas edit page and shop promo

**Files:**
- Modify: `app/(storefront)/collections/[slug]/page.tsx`: call `notFound()` when `slug === festival.slug && !festivalOn()`, and have `generateMetadata` return `{}` in the same case.
- Modify: `components/catalog-page.tsx:76-77,163-173`: the promo copy and link.

**Interfaces:**
- Consumes from Task 1: `festival` and `festivalOn`. `collectionProducts("christmas")` and `collectionTitles.christmas` already route through the existing page.

- [ ] **Step 1: Add the 404 for an expired edit.**

- [ ] **Step 2: Switch the shop promo while `festivalOn()`.** Use the ghost word `Christmas`, the kicker `The Christmas edit`, the heading `Extra 20% on 12 gift picks.`, the line `Hoodies, boots, 9060s and watches worth wrapping, on top of our 30% under retail.`, and the button `Shop the edit` → `/collections/christmas`. Keep the winter art. After the end, the current winter copy comes back unchanged.

- [ ] **Step 3: Check it in the browser.** Run `npm run dev` and open `/collections/christmas`. Expect 12 cards, each with the "Christmas +20%" tag and "44% off". `/shop` should show the Christmas promo after 8 cards.

---

### Task 4: Homepage band with Santa and countdown

**Files:**
- Create: `components/home/countdown.tsx` (client)
- Create: `components/home/festival-band.tsx` (server)
- Modify: `app/(storefront)/page.tsx`: render `{festivalOn() && <FestivalBand now={Date.now()} />}` directly after the hero, before `.home-arrivals`.
- Modify: `app/globals.css`: the `.xmas-*` rules.

**Interfaces:**
- Consumes from Task 1: `festival` and `festivalOn`.
- Produces: `Countdown({ ends, now }: { ends: number; now: number })` and `FestivalBand({ now }: { now: number })`.

- [ ] **Step 1: Build `Countdown`.** The first render uses `now` from the server, so hydration matches. A 1 s `setInterval` in `useEffect` keeps it ticking. Days, hrs, min and sec are zero-padded in Anton, with `font-variant-numeric: tabular-nums`. At zero it calls `useRouter().refresh()` once. The wrapper is `role="timer"` with `aria-label="Offer ends 25 December, 11:59 pm IST"`, and the digits are `aria-hidden`, so screen readers aren't fed every second.

- [ ] **Step 2: Build `FestivalBand`.** It's a section with `aria-labelledby`. Kicker: `The Christmas edit · ends 25 Dec` (in snow, not gold). Heading: `Extra 20% on 12 gift picks`. Line: `On top of our 30% under retail. Hoodies, boots, 9060s and watches worth wrapping.` Then the `Countdown`, and the button `Shop the edit` → `/collections/christmas`. Copy the Santa-on-scooter SVG with `aria-hidden="true"`, 8 snow dots and the snow ground curve from the approved mockup `.superpowers/brainstorm/517-1797233596/content/christmas-look.html` (option A).

- [ ] **Step 3: Style it.** The band is cranberry, and the clock cells are deep red with a gold top rule. Below 48rem, stack the scene under the copy and drop it to 200px. Put the snowfall and the `ride` bob under `@media (prefers-reduced-motion: no-preference)`. Check that snow `#F6F1E7` on `#B3121F` is at least 4.5:1.

- [ ] **Step 4: Check it in the browser at 1440px and 390px.** The band sits under the hero and the countdown ticks. With reduced motion emulated, the snow is still and the countdown still ticks.

---

### Task 5: Verify end to end and record

**Files:**
- Modify: `CLAUDE.md`: one status bullet under the active handoff.

- [ ] **Step 1: Run the full checks**

Run: `npm run lint; npm run typecheck; npm test; npm run build`
Expected: all pass.

- [ ] **Step 2: Browser pass on the production build (`npm start`).** Add `new-balance-9060` to the bag; the drawer total shows the sale price. Run the demo checkout; the receipt total equals the drawer total. Switch the region to India; the INR price matches `productPrice`.

- [ ] **Step 3: Check the expiry.** Temporarily set `ends` to a minute ago. Expect the home band gone, `/collections/christmas` returning 404, cards without the tag and at 30%, and the shop promo back to winter. Then restore `2026-12-25T23:59:59+05:30`.

- [ ] **Step 4: Add the CLAUDE.md bullet.** Christmas edit (14 Dec 2026): `lib/festival.ts` config, 12 picks at an extra 20% till 25 Dec 23:59 IST, the Santa band and `/collections/christmas`. For the next festival, edit `lib/festival.ts` and swap the scene SVG.
