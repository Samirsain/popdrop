# POPDROPS 2.0 — baseline audit (P0)

8 Dec 2026, before the `D:\codex.md` redesign. Screenshots: `docs/redesign/before-home-desktop.jpeg` (1440 px) and `before-home-mobile.jpeg` (390 px).

## Stack

- **Framework:** Next.js 16.3.4 App Router (webpack dev and build), React 19.2.8, TypeScript, npm.
- **Styles:** Tailwind 4 used only for tokens (`app/tokens.css`). The base layer is `app/base.css`; component CSS is in `app/globals.css`.
- **Libraries:** Radix Dialog (bag, search, menu, zoom), lucide-react, `motion` (panel entrance and page fade), react-hook-form + zod (account), Supabase (accounts and orders).
- **Already installed:** `gsap` and `lenis` were installed but unused. Lenis stays unused, because the spec requires native scroll.
- **Added for 2.0:** `three`, `@react-three/fiber` 9, `@gsap/react`, `@fontsource/inter`, `@types/three`.

## Routes (all kept)

`/`, `/shop`, `/collections/[slug]` (fashion, sneakers, watches, men, women, new, trending, deals, under), `/categories`, `/products/[slug]`, `/saved`, `/checkout`, `/checkout/success`, `/account`, `/[page]` (about, contact, shipping, returns, faq, privacy, terms), `/admin` and its sub-routes, `/api/stripe/webhook`.

## Data and commerce contracts (unchanged by the redesign)

- **Catalog** (`lib/catalog.ts`):
  - 83 products and 25 brands;
  - prices are integer US cents, with `compareAt` = brand US retail and `price` = 70% of retail;
  - optional `variants`, `colourways`, `details` and `video`;
  - tags `men`, `women`, `tops`, `bottoms`, `new`, `trending`;
  - `outfitPairs` lists the outfit pairs.
- **Markets** (`lib/markets.ts`): display currency with sample rates.
- **Bag, saved items and market** (`components/store-context.tsx`): kept in `localStorage` (`popdrops-store-v1`) through `useSyncExternalStore`. A bag line's identity is slug + size + colour, with at most 10 of each.
- **Checkout** (`/checkout`): confirms a test order in the same browser, or hands off to Stripe-hosted Checkout in test mode when the env keys are set. Server-side validation is in `lib/bag.ts` and `lib/stripe-checkout.ts`.
- **Catalog filters** live in the URL: `q`, `category`, `gender`, `type`, `brand`, `sort`. The search is local and has no API.

## Checks

- `npm run typecheck`: pass.
- `npm run lint`: pass.

## Defect found

The home page threw `Element type is invalid. Received a promise that resolves to: undefined` at `NewArrivals` and kept reloading itself.

- **Cause:** a service worker from another app ("ads2pub", cache `ads2pub-static-v1`) was still registered on `localhost:3000` and served stale script chunks.
- **Proof:** after I unregistered it, the page hydrated cleanly.
- **Fix:** `public/sw.js` is a self-removing worker. Any browser holding the old registration will update to it, clear the stale `ads2pub-static-v1` cache and unregister.

## Redesign priorities (from codex.md, adapted)

- **Visual:** new tokens (ink, warm paper, lime, Inter body, 4–8 px radius), a dark editorial hero with a real photo and a decorative 3D tag, a value strip, a category bento, a split campaign, a pricing proof bar, a searchable brand directory, and a dark footer.
- **Shopping:** product cards gain a savings badge and quick shop; the product page gains gallery arrows and a counter, a test-mode note and a mobile add bar; the bag gains savings and checkout notices; empty states improve; a savings sort is added.
- **Motion:** GSAP reveals scoped per component and respecting reduced motion; a Three.js tag on eligible desktops only.
- **Art:** Codex delivers it per `codex-banner.md` into `public/art/`. Until then the pages fall back to the current `public/graphics/` files and real product photos.
