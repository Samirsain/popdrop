# POPDROPS — DESIGN.md

> **Creative direction:** Internet culture, curated like a premium editorial store.
> **Project:** Animated, 3D-inspired, discovery-led e-commerce homepage for the United States.
> **Status:** Design and implementation specification for Claude / Claude Code. The source of truth for established brand decisions is `popdrops.md`.

## 01 — Mission and execution rules

Act as a senior creative director, UI/UX designer, motion designer, and frontend engineer. Build an actual, fully functioning storefront, not a design proposal, static mockup, or generic Shopify clone.

Before writing code, read `popdrops.md` in full, inspect the repository, existing assets, dependencies, and routes. Preserve the established brand and any existing working functionality. Use this document to guide the design and implementation. If the repository already has a framework or component system, adapt to it rather than replacing it unnecessarily.

The ambition is the clarity of Apple product presentation, the typographic confidence of Nike, the visual energy of streetwear editorial, and the purposeful motion of high-quality creative websites. These are quality references, not templates to copy. The result must have a distinct POPDROPS identity.

**North star:** Make affordable products feel worth discovering, not cheap. Every section must help the shopper discover, understand, or buy a product.

**Never:** Invent verified reviews, star ratings, shipping promises, sale deadlines, inventory scarcity, sales numbers, or comparison prices for a live catalog. Demo products, prices, and review examples must be unmistakably identified as demo content. Do not imply an operational payment or newsletter service if none is connected.

## 02 — Brand foundation (non-negotiable)

| Attribute | Specification |
|---|---|
| Brand | POPDROPS |
| Market | USA only; USD, English (US) interface conventions |
| Business | Multi-category online store for trending, viral, interesting and useful products at accessible prices |
| Positioning | Discovery-led, budget-friendly, discount-focused, trend-aware |
| Audience | Shoppers interested in online trends, gadgets, sneakers, watches, accessories, collectibles and lifestyle finds; no verified demographic assumptions |
| Personality | Youthful, bold, modern, energetic, concise, approachable |
| Primary tagline | **Find What's Popping.** |
| Supporting brand line | **The Internet's Best Finds.** |
| Homepage campaign headline | **THE INTERNET'S FAVOURITE FINDS.** (exact campaign wording from the homepage brief) |
| Core promise | Trending products. Unexpected finds. Better prices. |

The campaign headline is not a replacement for the official tagline. Retain the tagline in the hero eyebrow or near the brand, and the supporting brand line in the footer or brand section. Keep the specified British spelling in the campaign headline only; use US English elsewhere.

### Logo

Use the finalized logo asset if supplied. Otherwise implement an interim, editable SVG based on the existing logo direction: a clean geometric P monogram plus a small electric-lime geometric accent, paired with a bold POPDROPS wordmark. The mark must remain legible at 16–24 px and work on white and black. Use the standalone P for the favicon and app/social icon. Do not add shopping bags, orbit rings, stars, gradients, or a tagline inside the logo. Do not present a provisional mark as the finalized brand artwork.

### Voice

Short, confident, human, and product-focused. Use phrases like “Just dropped.”, “Good finds. Better prices.”, and “Discover your next favorite.” Avoid generic luxury language, artificial urgency, excessive exclamation marks, and unverified superlatives.

## 03 — Creative concept: THE DROP STUDIO

A bright, gallery-like product studio meets a fast-moving internet culture magazine. Products are the art. Layouts use generous whitespace, large type, precise alignment, and unexpected but controlled asymmetry. The signature visual is a floating, photographic product constellation on a sculptural light-grey stage, with an occasional lime accent that makes the page instantly recognizable.

Three recurring design motifs:

1. **The Drop Stage:** pale studio surfaces, real product silhouettes, believable contact shadows, and restrained dimensional composition.
2. **The Drop Index:** compact editorial labels such as `01 / TRENDING`, thin rules, and small uppercase section eyebrows. These are navigational details, not decorative technical clutter.
3. **The Lime Signal:** lime marks important actions, selected filters, or a single promotional detail. It is not the default background of every card.

Balance the page rhythm: light hero → white shopping grid → soft-grey category gallery → dark cinematic featured drop → white deals → concise brand story → newsletter → black footer. Do not make each section look like an identical row of rounded cards.

## 04 — Design tokens

### Color

Use the exact official colors. Additional neutral derivatives are implementation suggestions, not new brand colors.

| Token | Hex | Usage |
|---|---|---|
| `--pop-black` | `#111111` | Headings, body, black panels, footer |
| `--pop-white` | `#FFFFFF` | Main canvas, cards, reversed text |
| `--pop-lime` | `#C6F36B` | Primary actions, active chips, small highlights |
| `--pop-slate` | `#777777` | Secondary text and metadata where contrast permits |
| `--pop-soft` | `#F4F5F3` | Product stages, alternating surfaces |
| `--pop-sale` | `#E5484D` | Restrained sale indicators only |
| `--border` | `#E4E6E1` | Hairline separators, controls |
| `--muted-readable` | `#595959` | Accessible small secondary text on light backgrounds |

Preserve the original palette's approximate 55% white / 30% black / 10% lime / 5% red emphasis as a directional balance, not a pixel quota. Sale red is optional and should be used sparingly. Use black text on lime. Do not use white text on lime. Do not rely on color alone to indicate a discount, validation error, or selected state. Verify WCAG AA contrast for actual text/background combinations.

### Typography

Use **Space Grotesk** for headings and prices, and **DM Sans** for body/UI. Prefer self-hosted, subsetted WOFF2 fonts with `font-display: swap` or the framework's optimized font loading. Use a system fallback if assets are unavailable.

| Role | Desktop | Mobile | Weight / treatment |
|---|---|---|---|
| Hero H1 | 76–104 px fluid | 42–58 px fluid | 700, 0.92–0.98 line height, -0.055em tracking |
| Section H2 | 48–64 px | 32–40 px | 700, 1.0–1.1 line height, -0.045em |
| Editorial H2 | 64–88 px | 40–52 px | 700, tight but legible |
| Product title | 17–19 px | 15–16 px | 600, 1.3 line height |
| Price | 20–24 px | 17–20 px | Space Grotesk 600, tabular numerals |
| Body | 16–18 px | 15–16 px | 400–500, 1.55–1.65 line height |
| Label / eyebrow | 11–12 px | 11–12 px | 600–700, +0.09em tracking |
| CTA | 14–15 px | 14–15 px | 700, uppercase where specified |

Use fluid `clamp()` sizing rather than forcing large headlines to fit through horizontal scaling. Keep hero line breaks intentional. Do not use ultra-condensed fonts, gradient text, or oversized uppercase for long paragraphs.

### Layout, spacing and surfaces

- Max content width: 1440 px; fluid gutters 24–64 px desktop, 24–32 px tablet, 16–20 px mobile.
- Grid: 12 columns desktop, 8 tablet, 4 mobile. Default gaps 24 / 20 / 12–16 px.
- Vertical section spacing: 96–120 px desktop, 64–80 px tablet, 48–64 px mobile.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120 px.
- Radii: 12 px small surfaces, 16–20 px product imagery, 24–32 px large editorial panels. Pill only for filters, badges and deliberate primary buttons.
- Primary CTA height: 52–56 px; tap targets at least 44 × 44 CSS px.
- Hairline borders and a subtle ambient shadow for elevated surfaces. Avoid shadow on every item. Product lighting shadows belong inside the product stage, not around the entire page.
- Set `box-sizing: border-box`; use responsive min/max widths, aspect ratios and reserved image space. No horizontal page overflow at any viewport.

## 05 — Homepage architecture and exact visual direction

Implement the following order. Keep a single H1. Use real anchor targets or routes, never dead `href="#"` placeholders for actions.

### A. Announcement bar

A 30–34 px black strip with centered white text, a tiny lime indicator, and restrained entrance motion. Default copy: “New drops. Fresh finds. Discover what's popping.” Link to New Arrivals. Do not advertise free shipping or time-sensitive offers without confirmed terms. Do not animate text so quickly that it becomes unreadable.

### B. Header / navigation

White, 72–80 px desktop header, sticky with a subtle bottom border. Left: horizontal P symbol + wordmark. Center: Shop, Trending, New Arrivals, Collections. Right: Search, Account, Shopping Bag with count. Use a consistent 20–22 px icon stroke; keep the bag count small and legible.

Mobile: menu icon, wordmark, search and bag; move account and the full nav into an accessible slide-in menu. Keep the menu and cart close controls easy to reach. Do not let sticky headers conceal anchored section headings (`scroll-margin-top`).

### C. Signature hero — The Drop Stage

This is the most important composition on the website. Build an immersive, full-width hero with an inner content grid. Target a desktop hero height of 620–720 px below the header, adjusted to actual viewport and content. Avoid forcing `100vh` on phones.

**Desktop layout:** 5/12 copy, 7/12 product stage, with a visual overlap only where safe. Use a white or soft-grey stage, no generic gradient background.

```text
┌─────────────────────────────────────────────────────────────────┐
│ FIND WHAT'S POPPING.                 01 / THE DROP STUDIO        │
│                                                                 │
│ THE INTERNET'S                         [ floating headphones ]   │
│ FAVOURITE                         [ watch ]                     │
│ FINDS.                                    [ HERO SNEAKER ]      │
│                                                                 │
│ Trending products. Unexpected       [ collectible / gadget ]    │
│ finds. Better prices.                     soft studio shadow    │
│                                                                 │
│ [ SHOP THE DROPS ↗ ] [ EXPLORE TRENDING ]                        │
│                                                  [ JUST DROPPED ]│
└─────────────────────────────────────────────────────────────────┘
```

**Composition rules:**

- One dominant, high-resolution sneaker or other catalog hero product (roughly 50–60% of stage width), two supporting products, and at most one small accent product. Use real product assets with transparent backgrounds or isolated studio photography; never emoji, fake 3D icons, or arbitrary geometry in place of merchandise.
- Set a deliberate foreground, midground, and background with realistic proportions, consistent light from upper-left, gentle shadows, and no product covering essential text or CTAs. Let one silhouette cross a stage boundary on desktop if it enhances the composition.
- Optional small product-linked label such as “Just dropped” or a calculated demo discount, never fabricated urgency. Keep text outside the most visually busy area. No giant discount sticker that competes with the headline.
- Primary CTA: lime with black text, “SHOP THE DROPS”, link to product discovery. Secondary: “EXPLORE TRENDING”, white/transparent with black outline, link to Trending Drops. Use a simple arrow detail and visible hover/focus states.
- Use a lightweight CSS 3D stage (`perspective: 1000–1400px`) with nested wrappers for static placement, gentle float, and pointer tilt so animations do not overwrite each other. If actual optimized 3D assets exist, consider one dynamically loaded model; never render an expensive scene just for novelty.
- Initial entry: eyebrow, headline lines, copy, CTAs, then product composition. Keep the H1 real accessible text and present in server HTML; never delay essential content visibility for a long intro.
- Desktop only: small pointer-driven stage tilt and subtle scroll parallax. On touch, use a static/low-motion arrangement with no pointer requirement.

**Mobile composition:** stacked, not shrunk. Copy first, with headline at 42–58 px and natural line breaks. Place a contained product stage (roughly 4:3 or 1:1) immediately below the CTA group. Primary CTA remains prominent; secondary CTA can be full width or a clear text-link if space is tight. Use a dominant product and 1–2 supporting products. All objects must fit within the safe crop. No content should be obscured by animation or an overlay.

### D. Brand marquee / transition

A thin editorial strip below the hero, with restrained repeated phrases: “FRESH DROPS · GOOD FINDS · BETTER PRICES · FIND WHAT'S POPPING.” Use a soft-grey or white surface with thin black separators; motion is optional, slow, pausable, and static under reduced motion. Repeated visual text is hidden from screen readers, with one meaningful accessible phrase.

### E. Trending Drops

Eyebrow `01 / DISCOVER`, heading “Trending right now.” and body “A find worth sharing.” Section-end CTA “View all drops”. Above the grid, offer a functional filter row: All, Gadgets, Sneakers, Watches, Collectibles, Fashion, Lifestyle. Highlight active filter with lime or black. Filter buttons must expose selected state and support keyboard navigation. Keep the product region visible and stable when filtering.

Desktop four columns, tablet two or three, mobile two (one at very narrow widths if necessary). Show a meaningful mix of categories. Optional New Arrivals link filters items by an actual `isNew` attribute. Under $25 is allowed only if computed from actual displayed prices.

### F. Shop by Category

Eyebrow `02 / EXPLORE`, heading “Find your next thing.” Six visually distinct category tiles:

| Category | Art direction |
|---|---|
| Gadgets | Clean overhead or angled tech studio shot |
| Sneakers | Dominant shoe silhouette, sport/editorial crop |
| Watches | Macro face and strap details, precise lighting |
| Collectibles | Figure silhouette, gallery display feel |
| Fashion | Cap, bag or accessories styled as an editorial flat lay |
| Lifestyle | Useful everyday object in an intentional lifestyle setting |

Create a 12-column editorial bento: two 6-column feature tiles in row one, four 3-column tiles in row two. Use image-led surfaces, large category labels and a small arrow, with white/black text based on contrast. Use neutral tones and one selective lime detail rather than six unrelated gradients. Desktop image zoom on hover, but no hover-dependent information. Mobile: two-column tile grid with the first feature tile optionally full-width; all labels visible. Selecting a tile opens or filters the actual catalog and updates the visible results.

### G. Featured Drop — Cinematic editorial

Eyebrow `03 / IN FOCUS`. One full-width dark editorial panel, with one hero product photographed or rendered against a charcoal studio environment. Split approximately 55% art / 45% copy, using a strong focal point and controlled lighting. Copy example: “THE ONE WORTH A CLOSER LOOK.” followed by the actual product name and accurate short benefit. Use one lime CTA, “SHOP THIS DROP”. Show the real/demo product price if applicable. Link to product details or quick view. No fake product claims.

Mobile: image first, text second, no cramped overlay. Keep the dark panel distinct from the otherwise light shopping page.

### H. Best Deals

Eyebrow `04 / BETTER PRICES`, heading “Good finds. Better prices.” Show a second product grid with actual discount-eligible products only, or explicitly labeled demo offers. Display current price, substantiated comparison price, and calculated percentage. No countdown clock. Use sale red only for small price-related text or badges, with compliant contrast. Include real ratings only if real review data exists. CTA “Explore deals” applies the sale filter or opens a real collection.

### I. Why POPDROPS?

A simple brand statement, “Discovery is the good part.” Keep this editorial rather than a grid of generic trust badges. Use three short pillars with understated line icons or typography: Trend-led discovery; A mix worth exploring; Accessible prices. Link to an About view if available. Shipping, return periods, authenticity, and secure-payment promises must reflect confirmed operational policies; otherwise omit or mark pending.

### J. Social proof

Heading “Good finds are worth sharing.” Real customer reviews and UGC only when available. In a prototype, use up to three cards conspicuously labeled “Demo review — illustrative only” with no verified badges, fabricated names presented as real customers, invented counts, or star averages. Prefer sample content about how the review layout will work. If this is a production build with no reviews, render an honest empty state inviting future feedback or hide the section.

### K. Newsletter

A generous soft-grey editorial panel with a single lime accent, headline “Get the next drop.” and copy “Fresh finds, new arrivals, and offers in your inbox.” Desktop split headline and form; mobile stacked. Email input + “KEEP ME IN THE LOOP” button, accessible label, clear consent/privacy information if subscribed for marketing, validation and loading/error/success feedback. If no provider exists, validate locally and explicitly say this is a demo; do not claim a real subscription was recorded.

### L. Footer

Deep black background, white text and selective lime accents. Horizontal light logo, primary tagline, and supporting brand line. Columns: Shop (Trending, New Arrivals, Deals, Collections), Help (Contact, Shipping, Returns, FAQ), POPDROPS (About, Privacy, Terms). Include social icons only when actual destinations are configured, or a clear “Coming soon” treatment in the demo. No fictional social handles or contact details. Show USA / USD context. A large restrained wordmark at the bottom is optional if it adds visual character without duplicating excessive content.

## 06 — Product system and shopping interactions

### Product card anatomy

Keep each card clean and consistent. White background; imagery on a `#F4F5F3` stage with 16–20 px corners. Product image aspect ratio 4:5, consistent padding and object-fit. Do not crop important merchandise details. The top left contains a compact, truthful label when appropriate; top right contains a 44 px wishlist button. Reserve space below imagery for category (optional), product name, selling price, comparison price (if valid), discount label and a quick-add control.

```text
┌────────────────────────┐
│ JUST DROPPED       ♡   │
│                        │
│     PRODUCT PHOTO      │
│                        │
│                    [+] │
└────────────────────────┘
GADGETS
Product name
$29.00  $39.00  −26%
```

The example is illustrative, not an actual offer. Use `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`; calculate savings from numeric amounts, never hardcode inconsistent discounts. Hide comparison prices when missing or not greater than selling price. Use product images that match the item and selected variant.

**Interaction states:** hover gently scales image (1.03–1.06) and reveals optional secondary photo; card itself stays stable. Wishlist toggles to a filled heart with `aria-pressed`, persisted locally for prototype. Quick add is always accessible on touch, hover and keyboard. Items requiring shoe size/color open a size/variant selector before adding. Product image and name open product quick view or product page; do not nest independent buttons inside links. Sold-out products disable purchase but allow browsing. Define default, hover, active, focus, loading, disabled and error states for interactive controls.

### Search

Open an accessible search dialog/sheet with autofocus, input label, clear and close buttons, debounced matching of names/categories/tags, recent or suggested searches only if meaningful, result count, empty state and product links. Escape closes and returns focus. On phones use a nearly full-screen sheet. Search works with the demo catalog even without backend.

### Cart drawer

Right-side drawer, 420–480 px wide desktop; full-width mobile. Header “Your bag” plus item count; product thumbnail, title, chosen variant, unit price, quantity stepper and remove action. Show a subtotal calculated from current cart data and clearly indicate shipping/taxes are not included until known. Empty state: “Your bag is waiting for a good find.” plus Browse drops. Persist demo cart with safe local storage handling and no hydration mismatch. Animate the bag icon/count and show a polite status message when an item is added. Do not trap the shopper in a drawer on each add; open it when explicitly requested or use a predictable, documented quick-add behavior.

If checkout is not integrated, provide an explicit demo-only checkout state instead of a fake checkout or payment confirmation. Account action should open a truthful preview/guest dialog or real account flow, not simulated authentication.

### Data architecture

Separate components from commerce data. Use a typed product model such as:

```ts
interface Product {
  id: string;
  slug: string;
  name: string;
  category: 'Gadgets' | 'Sneakers' | 'Watches' | 'Collectibles' | 'Fashion' | 'Lifestyle';
  description: string;
  priceCents: number;
  compareAtCents?: number;
  images: { src: string; alt: string; width: number; height: number }[];
  variants?: { id: string; label: string; available: boolean }[];
  isNew?: boolean;
  isTrending?: boolean;
  available: boolean;
  rating?: { average: number; count: number }; // only actual review data
  isDemo?: boolean;
}
```

Prepare a catalog adapter and separate cart/wishlist store. Seed varied, clearly marked fictional/unbranded demo items with internally consistent prices if no catalog is provided. Make price and inventory replacement straightforward for Supabase or another commerce backend. Never copy retailer photos without permission or imply affiliations with Apple/Nike or other reference brands.

## 07 — Motion and dimensional interaction system

Motion is a supporting layer, not a substitute for good imagery. Prefer transforms and opacity; avoid animating layout properties, large filters, or continuous expensive rendering. Use Motion for declarative sequences if installed; CSS for simple interaction; GSAP only for a genuinely complex sequence. Do not install three animation libraries for the same job.

| Interaction | Motion specification |
|---|---|
| Hero copy entrance | 450–650 ms, translateY 16–24 px to 0 + opacity; 60–90 ms stagger; no long preload sequence |
| Hero product entrance | 650–850 ms, translateY 20 px, scale 0.96 to 1, ease-out |
| Product float | 8–12 s oscillation, 6–12 px vertical amplitude, staggered phases, gentle rotation within 2 degrees |
| Pointer tilt | Fine pointer only; stage rotation within ±4 degrees; smoothly damped, reset on leave |
| Scroll parallax | At most 20–40 px across hero visibility, no scroll hijack; disable on mobile/reduced motion |
| Section reveal | 400–550 ms, opacity + translateY 12–20 px, once on entering viewport |
| Product / category hover | 180–280 ms, image scale up to 1.06, no layout shift |
| Primary CTA | 150–200 ms, gentle arrow translation 3–4 px, active press scale 0.98 |
| Wishlist / bag feedback | 180–300 ms scale feedback, status announcement; no giant flying objects |
| Drawer / dialog | 240–320 ms ease-out, overlay fade; preserve focus and scroll position |
| Marquee | 28–40 s per loop, pause control; stop under reduced motion |

Recommended easing: `cubic-bezier(0.22, 1, 0.36, 1)` for entrances; `cubic-bezier(0.2, 0.7, 0.2, 1)` for interactions. Use animation wrappers so placement, float and tilt don't compete for the same CSS transform. Observe visibility to pause offscreen animation. Use a maximum of one active hero animation system and avoid pointer listeners that trigger React rerenders for every event.

### Reduced motion and input capabilities

Honor `prefers-reduced-motion: reduce` in CSS and JS. Disable perpetual floating, marquee movement, parallax, and pointer tilt. Render final content state immediately; preserve functional state feedback through color, labels and minimal fades. No essential information should be hidden behind reveal animations. Do not enable hover/tilt for coarse pointers. For continuously moving content, provide a usable pause control.

### 3D asset decision

If the repository contains high-quality, appropriately licensed GLB/glTF products, consider dynamically importing a single lightweight Three.js / React Three Fiber hero model. Use compressed textures, restrained lighting, static fallback, no unnecessary post-processing, and pause rendering when hidden. Otherwise use isolated product photography with CSS depth and realistic shadows. A convincing 2.5D stage is preferable to generic, low-quality 3D geometry. Do not label a CSS photo collage as an actual 3D model. Never make WebGL a requirement for shopping.

## 08 — Image and art-direction checklist

The quality of assets will determine whether the result feels premium. Audit assets before implementation; do not use random external URLs just to fill space.

- Hero: one large, dominant isolated product (around 1200–1800 px source where justified), two or three consistent supporting cutouts. Transparent WebP/AVIF/PNG as appropriate; no visible rectangular background artifacts.
- Product cards: coherent studio photography with matching neutral surfaces and a consistent scale. Provide alternative angles when actually available.
- Categories: image crops that immediately communicate their category. Avoid generic stock imagery of people unless it meaningfully demonstrates the product.
- Featured drop: one wide or portrait-oriented editorial asset, depending on the split layout; consistent with the actual selected product.
- Keep a local asset manifest with product ID, source, license/permission status, alt text, and dimensions. Only use authorized product imagery in production. If final imagery is missing, use clearly labeled placeholders and document exactly what must be replaced; do not pretend placeholders are final photography.
- Use responsive `srcset`/framework image sizing, accurate aspect ratios, AVIF/WebP where beneficial, and lazy-loading below the fold. Prioritize the actual hero LCP asset, not every asset. Avoid remotely hosted images with unknown reliability.

## 09 — Responsive specifications

| Viewport | Layout expectations |
|---|---|
| 320–374 px | Compact nav, natural hero wrapping, one or two product columns only if controls and names fit; no clipping |
| 375–639 px | Stacked hero, 2-column product grid, 2-column category grid, full-width cart and search overlays |
| 640–767 px | Wider stacked hero or transitional split if readable, 2–3 product columns |
| 768–1023 px | 8-column layout, balanced hero split or stack based on available space, 2–3 product columns, mobile/tablet nav |
| 1024–1279 px | 12-column desktop grid, 3–4 product columns, split hero, full nav if it fits |
| 1280 px and above | Full editorial layout, 4 product columns, 1440 px max content width |

These are proposed implementation breakpoints; adapt to actual content rather than blindly following device labels. Test at 320, 375, 390, 768, 1024, 1440, and 1920 px, portrait/landscape where relevant. Check 200% browser zoom. Reserve space for all images and dialogs, and handle long product names and prices gracefully. Do not hide core purchase controls on mobile. Avoid hiding overflow globally to conceal layout defects.

## 10 — Technical implementation direction

### Stack

Keep the established project stack if present. For a new project, prefer Next.js App Router, TypeScript, Tailwind CSS, Motion, Lucide icons, and accessible dialog primitives (shadcn/ui or existing components if useful). Use server components for static sections and narrow client boundaries for interactive components. Introduce GSAP/Three.js only if a concrete visual requirement justifies them. Do not refactor unrelated parts of an existing repository.

Suggested structure (adapt to the actual repository):

```text
app/
  layout.tsx                 # Fonts, metadata, global shell
  page.tsx                   # Homepage composition
  globals.css                # Brand tokens and global styles
components/
  brand/Logo.tsx
  layout/AnnouncementBar.tsx
  layout/Header.tsx
  layout/Footer.tsx
  home/Hero.tsx
  home/HeroProductStage.tsx
  home/Marquee.tsx
  home/TrendingDrops.tsx
  home/CategoryGallery.tsx
  home/FeaturedDrop.tsx
  home/BestDeals.tsx
  home/BrandStory.tsx
  home/Reviews.tsx
  home/Newsletter.tsx
  commerce/ProductCard.tsx
  commerce/ProductGrid.tsx
  commerce/QuickView.tsx
  commerce/SearchDialog.tsx
  commerce/CartDrawer.tsx
  commerce/MobileMenu.tsx
lib/
  catalog.ts                 # Catalog adapter / filtering
  format.ts                  # USD prices, discounts
  commerce-types.ts
  commerce-store.ts          # Cart / wishlist persistence
public/
  brand/
  products/
  categories/
```

### SEO and accessibility

- Semantic landmarks, skip-to-content link, one H1, ordered heading hierarchy, descriptive links, meaningful image alt text; decorative product collage layers may be hidden from assistive technology if equivalent content is available.
- All controls keyboard-operable with clearly visible focus indicators; dialogs trap focus, support Escape, close reliably, and return focus to their trigger. Announce cart and form changes via polite live regions.
- Support reduced motion, contrast, text reflow, screen reader labels, touch targets and error messages associated with fields. Use real buttons and links, not clickable `div` elements.
- Metadata title: `POPDROPS | Find What's Popping.` Suggested description: `Discover trending gadgets, sneakers, watches, collectibles and everyday finds at POPDROPS.`
- Add Open Graph/Twitter metadata using a real local brand image, favicon using the P mark, and accurate site language. Set canonical URL only once the actual domain is known. Avoid false product/review structured data; omit production indexing for an unreleased demo where appropriate.

### Performance targets

Target good Core Web Vitals at the 75th percentile in production: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. These are objectives, not claims of measured success. Aim for Lighthouse mobile performance ≥ 90 on a representative production build when the environment allows. Keep the initial page lightweight; defer noncritical JS, 3D and below-fold media; minimize font variants and dependencies. Verify layout space for dynamic cart counts and product images. No avoidable network waterfalls, broken image requests, hydration warnings or console errors.

## 11 — Anti-generic design quality gate

Reject the first implementation if it looks like a default UI kit. Specifically avoid:

- Giant gradient blobs, glass panels, neon glows, decorative orbit lines, floating geometric shapes unrelated to products.
- Identical rounded boxes in every section, default component styling, generic “premium quality” stock badges, excessive pill labels.
- Hero with tiny products, arbitrary image placement, weak typography, or product photos covering the headline.
- Fake ratings, fake customer counters, invented testimonials, false scarcity, unverified shipping or return promises.
- Scroll hijacking, endless entrance animations, inaccessible hover-only controls, invisible focus indicators, or expensive animation libraries used without purpose.

The hero must have a strong silhouette and a recognizable hierarchy even in a still screenshot. Products must look tangible and desirable. The page must still be aesthetically coherent without animations. Compare desktop and mobile separately: mobile is a designed composition, not just a narrower desktop.

## 12 — Build order and acceptance criteria

Execute in the repository, not merely in a chat response. Follow this sequence:

1. Read `popdrops.md` and `DESIGN.md` completely. Inspect existing assets, routes, dependencies, and package scripts. Identify missing assets and backend services without inventing them.
2. Establish global tokens, typography, logo handling and layout primitives; preserve existing functionality.
3. Build announcement, navigation and the hero first. Review desktop and mobile hero compositions before continuing.
4. Create typed catalog data/adapter, product cards, browsing, filtering, product quick view, wishlist, and cart state.
5. Complete the category gallery, featured drop, deals, brand story, review state, newsletter and footer.
6. Implement motion progressively and reduced-motion equivalents. Optimize images and client boundaries.
7. Run project-specific lint, typecheck, tests and production build. Use browser tools/screenshots if available and repair issues rather than just reporting them.
8. Deliver a concise implementation report: changed files, commands run and results, screenshots if captured, missing assets/integrations, and clear launch blockers. Never report unexecuted tests as passing.

### Definition of done

- [ ] Homepage contains every requested section; visual rhythm, brand colors, typography and logo direction match the source brief.
- [ ] Hero uses the exact campaign headline, official tagline, two functional CTAs, and an intentional product-led dimensional composition.
- [ ] All product and category assets are accurate or openly marked as placeholders; all demo data is identifiable.
- [ ] Shop, Trending, New Arrivals and Collections navigation lead to meaningful destinations.
- [ ] Search matches catalog data, clears correctly, and supports no-results state.
- [ ] Category selections and deals filters change the actual visible product set.
- [ ] Quick-add and variant selection work; cart quantity, removal, subtotal, count and persistence behave consistently.
- [ ] Wishlist toggles, persists in demo, and is accessible.
- [ ] Newsletter handles invalid input and honest success/error or demo feedback.
- [ ] Account, checkout, policies and social links do not pretend unconnected services are active.
- [ ] Mobile menu, overlays, keyboard focus and Escape behavior work; no content clipping or horizontal overflow.
- [ ] Motion respects reduced-motion preferences, works without pointer input, and does not block access to products.
- [ ] Image loading, metadata, semantics, accessibility, responsive layouts and performance are reviewed.
- [ ] Lint/typecheck/build/test results are recorded honestly; no known console errors remain in tested flows.

## 13 — Production launch boundaries

`popdrops.md` records that domain, trademark and social-handle availability are not verified. This design specification does not verify them. Before public launch, confirm the brand name, finalized logo, domain/handles, US business and tax requirements, sourcing/authenticity, real catalog and substantiated pricing, inventory, payment provider, shipping/returns policies, customer support, privacy/terms, consent handling, and actual review data. Do not use the demo checkout or newsletter as production infrastructure.

**Final instruction to Claude:** Implement the complete, working homepage. Do not stop at an explanation, a design system, or a static mockup. Use this document as the creative and engineering contract; when assets or services are missing, build the honest functional demo, identify the limitations, and leave clean integration points. The finished experience should feel unmistakably POPDROPS: fresh, minimal, bold, product-first, and worth exploring.
