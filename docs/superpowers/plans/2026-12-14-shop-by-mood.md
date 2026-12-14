# Shop by Mood Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the orange "Shop by edit" accordion with a minimal "Shop by mood" edit rail: four cross-aisle mood edits, the open one showing four real product cards, each mood with its own collection page.

**Architecture:** `moodEdits` in `lib/catalog.ts` defines the four moods: three curated slug lists, plus a rule for Gifts under $75. `collectionProducts` and `collectionTitles` learn their slugs, so `/collections/<slug>` works through the existing route. The home page builds `{ slug, title, description, count, products }` for each mood and passes it to a new client `ShopByMood` component that reuses `ProductCard`.

**Tech Stack:** Next.js 16.3.4, React 19, TypeScript, plain CSS in `app/globals.css`, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-14-shop-by-mood-design.md`

## Global Constraints

- Mood slugs and titles: `winter-layers` "Winter Layers", `off-duty-weekend` "Off-Duty Weekend", `gifts-under-75` "Gifts under $75", `statement-pieces` "Statement Pieces".
- Curated picks are exactly the slugs listed in the spec, in that order.
- Gifts: `salePrice(product, festive) < 7500`, interleaved by aisle (fashion, sneakers, watches, figures, glasses, repeating).
- Copy: eyebrow "The edits", heading "Shop by mood.", lede "Four edits that cut across every aisle.", link "View the edit · N pieces".
- Descriptions:
  - Winter Layers: "Fleece, faux fur and cable knit, with boots that handle the cold."
  - Off-Duty Weekend: "Easy polos, cargos and Sambas, with shades and a G-SHOCK for the weekend."
  - Gifts under $75: "Figures, shades and small finds that wrap well, all under $75."
  - Statement Pieces: "The loud ones: Tour Yellow Jordans, zebra faux fur and neon on the wrist."
- Visuals: white section, hairlines `#E7E3DC`, Inter. The open mood is `#1C1B19` and underlined; muted text is `#5F5C57` (at least 4.5:1). The product fade lasts 300ms and is off under `prefers-reduced-motion`.
- Desktop (64rem and up): list 30%, cards 70% in 4 columns. Below 64rem: a horizontally scrolling chip row, then a 2-column card grid of 4.
- Commit only when the owner asks.

## Review Focus

1. A curated slug renamed or removed later: the test fails instead of the mood quietly shrinking.
2. Christmas ends: Gifts is recomputed with `festivalOn()`, so its count and members follow the live price.
3. Keyboard: each mood is a button with `aria-pressed`; Tab reaches the chips, Enter switches, and focus stays put.
4. Phones: the chip row scrolls inside itself and the page has no sideways scroll.
5. No stale bits: no `shop-edit` class or `editOptions` remains.

---

### Task 1: Mood data

**Files:** Modify `lib/catalog.ts`. Test: `scripts/moods.test.mjs`.

**Interfaces (produced):**
- `moodEdits: readonly { slug: string; title: string; description: string; picks?: readonly string[] }[]`
- `collectionProducts(slug)` returns the curated picks in order, or the Gifts rule.
- `collectionTitles[slug]` is the mood title with a full stop.

- [ ] **Step 1: Write the failing test `scripts/moods.test.mjs`.**
  - Each curated mood has 8 products and they match its picks.
  - Every Gifts item has `salePrice(p, festivalOn()) < 7500`, and Gifts spans at least 3 categories.
  - `collectionTitles["winter-layers"] === "Winter Layers."`
- [ ] **Step 2:** Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test scripts/moods.test.mjs`. Expected: FAIL (no `moodEdits`).
- [ ] **Step 3:** Implement the interfaces above in `lib/catalog.ts`.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.

### Task 2: The ShopByMood section

**Files:**
- Modify `components/home-sections.tsx`: replace `ShopByEdit` with `ShopByMood`.
- Modify `app/(storefront)/page.tsx`: drop `editOptions` and `edits`, and build the moods.
- Modify `app/globals.css`: drop the `shop-edit-*` rules and add the `mood-*` rules.

**Interfaces:** `ShopByMood({ moods }: { moods: { slug: string; title: string; description: string; count: number; products: Product[] }[] })`.

- [ ] **Step 1:** Build `ShopByMood`.
  - One open mood in `useState`. Number and title buttons carry `aria-pressed`.
  - The open mood shows its description and a `Link` to `/collections/<slug>` reading "View the edit · N pieces".
  - The cards grid renders `ProductCard` for `products.slice(0, 4)`, with `key` on the mood slug so the fade restarts on change.
- [ ] **Step 2:** In the page, map `moodEdits` to `{ ...mood, count, products }` from `collectionProducts(slug)`, and render `<ShopByMood moods={moods} />` where `ShopByEdit` was. Remove `editOptions`, the now-unused imports, and the `shop-edit` CSS (30 lines, including the media queries).
- [ ] **Step 3:** Add the `mood-*` CSS following Global Constraints.
- [ ] **Step 4:** Run `npm run typecheck; npm run lint`. Expected: clean. Then run `grep -rn "shop-edit\|editOptions\|ShopByEdit" app components`. Expected: no output.
- [ ] **Step 5:** Check it in the browser at 1440, 900 and 390.
  - Switching moods changes the cards and the link count.
  - Each `/collections/<slug>` lists the mood.
  - There's no sideways scroll, the chips scroll on their own, and there are no page errors.

### Task 3: Verify and record

- [ ] Run `npm run lint; npm run typecheck; npm test; npm run build`. Expected: all pass.
- [ ] Add a `CLAUDE.md` bullet for Shop by mood, with the moods, the rule, the files, and the fact that it replaced Shop by edit.
