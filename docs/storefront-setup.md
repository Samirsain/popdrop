# PopDrops storefront setup

The storefront builds on Next.js App Router, React 19, and Node.js 22 or later. Keep the existing Runway, Shoe Atelier, search, category navigation, bag, and hosted Stripe Checkout as the shopping entry points.

## Architecture

| Area | Code |
| --- | --- |
| Pages, checkout and account routes | `app/(storefront)` |
| Shared Tailwind UI primitives | `components/ui` |
| Navigation, product and bag UI | `components` |
| Cart state and catalog validation | `components/store-context.tsx`, `lib/bag.ts` |
| Storefront motion and GSAP/Lenis campaign behavior | `components/animation` |
| On-demand Cloud Runner stage | `components/three` |
| Supabase account sessions and order queries | `lib/supabase`, `proxy.ts` |
| Stripe checkout and order synchronization | `lib/stripe-checkout.ts`, `app/api/stripe/webhook` |
| PostgreSQL policy and order migration | `supabase/migrations` |

Desktop visitors can open the Cloud Runner stage on demand. The static photo serves mobile, reduced-motion, data-saving, and unsupported WebGL devices. The stage tilts a product photograph above a 3D display plinth. Lenis enhances desktop wheel scrolling on the homepage, and GSAP handles the campaign reveal.

The workspace registry denied network access. The existing cart store and Three.js stage are in use while Zustand, React Three Fiber, and Drei are pending. The cart's browser storage format stays compatible with existing saved bags.

## Local and Vercel configuration

1. Use `npm ci` and `npm run dev` for local work. For Vercel, import this Next.js project with the existing build command and a Node.js 22 or 24 runtime.
2. Copy the applicable settings from `.env.example` into `.env.local` for local work or the matching Vercel environment for previews.
3. For Supabase, apply the migrations in `supabase/migrations` in filename order. A reviews-only store needs just `202612100001_popdrops_reviews.sql` and `202612140001_popdrops_review_media.sql`; the second adds the `media` column and the public `review-media` Storage bucket for review photos and videos. Product reviews open once the URL, publishable key and secret key are all set. The same keys also allow customer accounts, but those stay off unless `POPDROPS_CUSTOMER_ACCOUNTS=on`. If your network has no IPv6, connect through the project's Session pooler (`aws-1-<region>.pooler.supabase.com:5432`, user `postgres.<project ref>`) rather than `db.<ref>.supabase.co`. To take a review down, set `hidden` to true on its row in the `popdrops_reviews` table. Configure the **Confirm signup** and **Magic Link** email templates to display the six-digit `{{ .Token }}` code. Enable email Auth and configure its mail provider for the intended audience. [Supabase passwordless email guide](https://supabase.com/docs/guides/auth/auth-email-passwordless)
4. In the same Stripe sandbox as checkout, add a webhook at `/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`. Copy its signing secret into the corresponding environment. [Stripe Checkout fulfillment guide](https://docs.stripe.com/checkout/fulfillment)
5. Sign in before placing a sandbox order to see it on `/account` after webhook delivery. Guest checkout continues to show the confirmation in the checkout browser. Test orders still appear in the Stripe Dashboard and in the existing order desk when its matching read key is set.

Stripe is limited to sandbox payments while the catalog and FX rates are illustrative. Live use requires approved products and pricing, shipping and taxes, fulfilment, and the store policies. Vercel publication and hosted account checks require the project's real environment settings.
