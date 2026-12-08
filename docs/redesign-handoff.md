# POPDROPS 2.0 handoff

The storefront redesign keeps the existing Next.js routes, real product catalog, URL filters and test checkout. See the [baseline audit](redesign-audit.md) for the original route and commerce contracts.

## Implementation

- The homepage uses the campaign artwork, category bento, winter edit, outfit pairs, price comparison and brand directory. The desktop hero can load the procedural POP Orbit scene. Mobile, reduced-motion and WebGL-disabled browsers get the poster.
- Shop and collection pages share the catalog, search and filter controls. Brand counts reflect the current category, audience and clothing type. Quick shop and the product page reuse the same size validation and bag logic.
- The 17 assets in `public/art/` are documented in the [art manifest](../public/art/manifest.json). All entries await owner approval. The [art brief](../codex-banner.md) specifies their placement and budgets.
- The redesign lives in the storefront pages, shared components, `app/globals.css`, `lib/graphics.ts` and `lib/catalog.ts`. The existing test checkout and server-side purchase validation retain their own routes.

## Local checks

```sh
npm ci
npm run lint
npm run typecheck
npm run build
npm run start -- --port 3108
```

Lint, typecheck and the webpack production build passed. Playwright Chromium verified the following against the production build.

- The home page fits at widths from 320 to 1920 CSS pixels. Shop, category and audience pages, the About page, Saved finds, checkout and three product pages fit at 320 px.
- The responsive campaign sources and artwork loaded. The desktop POP Orbit canvas rendered, and the poster appeared with reduced motion, unavailable WebGL and after simulated context loss.
- The mobile menu restored focus on Escape. Search, URL sorting and browser history worked. The product gallery, image zoom and saved items persisted as expected.
- Quick shop rejected a missing size, added the selected variant and supported quantity changes. The local demo checkout produced a confirmation, and the cancel route showed its notice.

One cold mobile Chromium run at 390 CSS px, 4× CPU slowdown, 150 ms latency and 1.6 Mbps downstream measured **3.02 s LCP** and **0.0006 CLS**. The mobile hero transferred 124 KB and the resized chrome poster 2.8 KB. Initial script tags totaled 259 KB gzipped, including the framework. The LCP sample exceeded the brief's 2.5 s target. Field Core Web Vitals, Lighthouse scores, screen-reader coverage and hosted Stripe Checkout remain unverified.

### Screenshots

- Desktop homepage [before](redesign/before-home-desktop.jpeg) and [after](redesign/after-home-desktop.jpeg)
- Mobile homepage [before](redesign/before-home-mobile.jpeg) and [after](redesign/after-home-mobile.jpeg)
- [Desktop POP Orbit](redesign/home-orbit-desktop.jpeg)
- [Desktop](redesign/storefront-review-desktop.jpeg) and [mobile](redesign/storefront-review-mobile.jpeg) route review sheets

## Release and rollback

Review the redesign branch in preview before merging. The release review includes asset approval, product image rights, inventory, shipping, taxes, returns and live payment configuration. The storefront continues to accept only the local demo flow or Stripe test credentials.

If a merged redesign needs to be rolled back, revert the redesign commit as a unit so its components, styles and artwork stay in sync. The previous storefront assets remain available in `public/graphics/`.
