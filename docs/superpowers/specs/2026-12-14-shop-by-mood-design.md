# Shop by mood: the home edit rail

Short design, 14 Dec 2026. The owner picked approach A, mood edits with Claude choosing the products, and layout A, the edit rail, from the browser mockup.

## Why

"Shop by edit" (Women, Men, Accessories, Action Figures) did the same job as "Explore the essentials" (the five category cards): both send people to category pages. The owner wants the section to be different, and minimal, premium and aesthetic.

## Goals

- Browse by mood instead of by product type. Four edits, each mixing aisles:
  - **Winter Layers:** `stussy-8-ball-hoodie`, `skims-teddy-boxy-zip-up-jacket`, `carhartt-wip-hooded-sweatshirt-jacket`, `abercrombie-wool-blend-barn-jacket`, `lauren-ralph-lauren-cable-knit-cardigan`, `timberland-premium-6-inch-waterproof-boot`, `ugg-tasman-ii-men`, `sunski-treeline`.
  - **Off-Duty Weekend:** `adidas-samba-og`, `kith-tilden-polo`, `carhartt-wip-og-cargo-pant`, `new-balance-9060`, `polo-ralph-lauren-relaxed-fit-pleated-chino`, `casio-g-shock-ga2100-1a1`, `le-specs-outta-love`, `sunski-tango`.
  - **Gifts under $75:** a rule, not a list. Every product whose current price (Christmas price included) is under $75, interleaved by aisle so the first four show variety.
  - **Statement Pieces:** `air-jordan-4-retro-tour-yellow`, `adidas-originals-zebra-faux-fur-jacket`, `swatch-neon-to-the-max`, `blenders-millenia-dx-orchid-cloud`, `free-people-fitted-velvet-military-jacket`, `neca-beetlejuice-beetlejuice-matador-beetlejuice-sandworm`, `adidas-dill-aop-polar-fleece-jacket`, `quay-nightfall-medium`.
- Each mood has its own page at `/collections/<slug>`, through the existing collections route (like the Christmas edit).
- Visitors can shop straight from the home page: the open mood shows its first four products as real product cards (price, heart, quick add, Christmas tag).

## Look (layout A, as in the mockup)

- White section with hairline rules and Inter. The eyebrow reads "The edits", the heading "Shop by mood.", and the line under it "Four edits that cut across every aisle."
- Desktop: the moods sit in a numbered list in the left 30%. The open one is ink and underlined, with a one-line description and "View the edit · N pieces →". The others are muted #5F5C57, so they still pass 4.5:1. The right 70% holds four product cards.
- Tablet and phone: the moods become a swipeable row of chips above a 2×2 product grid.
- Switching moods fades the products in over 300ms, with no fade when motion is reduced. One mood is open at a time; each mood is a button with `aria-pressed`.

## Non-goals

- No orange panel, giant ghost text or large cutout.
- No change to "Explore the essentials", "Just landed" or the Christmas edit.

## Approaches considered

- **Mood edits (picked):** cuts across aisles, so it's distinct from the category cards and reads as curated.
- **By person** (Women, Men, gifts for him or her): it duplicates the header links.
- **By price:** useful, but utilitarian rather than premium.
- **Layout B, mood tiles:** calmer, but it doesn't let people shop from the home page, and its tones sit close to the category cards.

## Build notes

- `moodEdits` in `lib/catalog.ts` sits next to the collections. `collectionProducts` and `collectionTitles` learn the four slugs. The Gifts rule follows `festivalOn()`, like Under $100.
- `ShopByMood` replaces `ShopByEdit` in `components/home-sections.tsx`. The old `editOptions` and the `shop-edit-*` CSS go.
- Tests: every pick exists, the curated moods have 8 each, Gifts contains only products under $75 and spans at least three aisles, and each slug resolves through `collectionProducts`.
