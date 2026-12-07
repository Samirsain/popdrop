# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Shoppers who follow online trends and want branded fashion, sneakers and watches for less. They arrive from social posts or ads, browse on phones as often as desktops, and decide quickly whether a find is real, worth it and cheaper than the brand. No verified demographics exist; do not invent any.

Market: international. Prices are stored in USD and shown in the visitor's local currency automatically, and the displayed price is the charged price (confirmed 7 Dec 2026).

## Product Purpose

POPDROPS is a discovery-led online store for real, branded products at 30% under the brand's own US retail price. A shopper finds a product, trusts it, picks a size and pays. Success is a visit that ends in a confident order.

## Positioning

Every product is a real item from a named brand (Carhartt WIP, adidas, Nike, Fossil, Casio, Swatch, SKIMS and others), shown with the brand's own retail price struck through and the POPDROPS price 30% lower. The discount is the offer; the curation is the reason to come back.

## Operating Context

- Catalog lives in `lib/catalog.ts` (prices in integer US cents). The owner adds products from research sheets with brand photos, retail price, sizes and source page.
- Checkout runs in demo mode by default and through Stripe-hosted Checkout when keys are set. Orders appear in the read-only `/admin` dashboard.
- Customer accounts use Supabase email codes; signed Stripe events write orders.
- Campaign graphics (hero, category and banner art) are produced separately by Codex from a `work.md` brief and dropped into named slots.

## Capabilities and Constraints

- Categories with real products: Fashion (men and women; tops and bottoms), Footwear, Watches. Gadgets, Collectibles and Lifestyle have no products and stay hidden.
- Only real products the owner supplied are listed. No mock, demo or generated products anywhere in the storefront (confirmed 7 Dec 2026). Shoe Atelier and the homepage runway and 3D sections are removed for this reason.
- Pricing rule: compare-at = brand US retail, price = 70% of it, shown as original price struck through, sale price, and a "30% OFF" badge.
- Features to preserve: search, filters, sort, size selection, wishlist (saved), currency preview, persistent bag, checkout, accounts, order confirmation, admin orders.
- Stack: Next.js 16 App Router, React, Tailwind, shadcn/ui, GSAP + Lenis, Motion. Read `node_modules/next/dist/docs/` before using Next APIs.
- Open: real stock levels, shipping, tax and fulfilment are not set up; image rights for brand photos must be cleared before a public launch.

## Brand Commitments

- Name POPDROPS. Tagline "Find What's Popping." Supporting line "The Internet's Best Finds." Core promise "Trending products. Unexpected finds. Better prices."
- Logo: the P monogram with an electric-lime accent plus the POPDROPS wordmark (`public/brand/`, `brand-identity/`). Flat, black, white and lime only.
- Brand colours: Pop Black #111111, Pure White #FFFFFF, Electric Lime #C6F36B (black text on lime, never white), Sale Red #E5484D for sale signals only.
- Voice: short, confident, human, product-focused. No artificial urgency, no exclamation-mark hype, no unverified superlatives.

## Evidence on Hand

- 83 real products with brand photography in `public/products/<slug>/`, retail prices, sizes and spec rows in `lib/catalog.ts`.
- Research sheets: `public/products/*.zip` (upper and bottom wear), earlier PDFs for sneakers and watches.
- Absent and never to be invented: reviews, ratings, customer counts, sales numbers, shipping promises, stock scarcity, press, testimonials, partner logos.

## Product Principles

1. Real or nothing: every product, price and claim on the page is true and traceable.
2. The price is the hook: original price, our price and the 30% saving are always legible together.
3. Product first: brand photography leads; interface chrome stays out of the way.
4. Fast to decide: a shopper reaches size and bag in as few steps as possible on a phone.
5. Discovery over catalogue dump: curated edits and pairings make the store worth browsing.

## Accessibility & Inclusion

WCAG 2.2 AA: skip link, one H1 per page, landmarks, visible focus, full keyboard operation, focus-trapped dialogs closing on Escape, live-region announcements for bag changes, alt text, 44px targets, reduced-motion fallbacks. Never signal a discount, error or selection by colour alone.
