# Local currency for every country

Status: awaiting the owner's approval, December 9, 2026.

## Intent

POPDROPS is registered in the USA and is preparing to launch. The owner wants a visitor from any country to see the whole store in their own currency automatically, and to pay that same amount. PRODUCT.md confirms the rule: the displayed price is the charged price.

## Goals

- Detect the visitor's country on the first request and show every price in that country's currency. This covers product cards, the product page, the bag, outfit pairs, checkout and the receipt, with no USD flash first.
- Charge exactly the shown amount, in that currency, through Stripe Checkout.
- Let the visitor change country in the footer. Their choice wins over detection.
- Keep "30% under the brand's US retail" visible in every currency: our price and the struck retail price are converted the same way.

## Non-goals

- Taxes, import duties and local payment methods (iDEAL, UPI and so on). These belong to the launch-and-legal work that follows.
- Translating the site. It stays in English, though number and date formats follow the visitor's locale.
- A second gateway. Razorpay needs an Indian or Malaysian business, and Square charges US sellers in USD only.

## Anti-goals

- The checkout charging a different amount from the one the bag showed. This would fail even if every price looked right.
- Showing a currency that Stripe cannot charge.

## Approaches

- **A. Our own daily exchange rates. Chosen by the owner.** The whole store shows the local price, and Stripe charges exactly that. POPDROPS pays Stripe's currency conversion fee, which is not yet confirmed for a US account and is commonly cited at 1 to 2%.
- **B. Stripe Adaptive Pricing.** The store stays in USD and only Stripe's page converts. The customer pays 2 to 4% more. Rejected because the store does not show the local currency.
- **C. Estimated store prices plus Adaptive Pricing at checkout.** Rejected because the shown and charged amounts differ, which breaks the price rule.

## Design

1. **Prices stay stored in USD cents** in `lib/catalog.ts`. Conversion happens only at display and at checkout.

2. **Countries.**
   - A market becomes any country code whose currency Stripe supports and the rates source covers. Country names come from `Intl.DisplayNames`.
   - Any other country is shown in USD.
   - The current codes (US, CA, NZ) remain valid, so saved bags and demo receipts keep working.

3. **Detection.**
   - `proxy.ts` reads the hosting country header: Vercel's `x-vercel-ip-country`, with Cloudflare's `cf-ipcountry` as a fallback.
   - It stores the country in a cookie when none is set. Without a header, as in local development, the country is US.
   - A country picked in the footer overwrites the cookie.
   - The server renders with that country, so the first paint is already in the right currency.

4. **Rates.**
   - The server fetches USD-based rates from one free daily source, open.er-api.com, which covers about 160 currencies and needs no key.
   - The rates are cached for a day.
   - The client receives the rate table with the page, so changing country in the footer needs no extra request.
   - The source asks for attribution, so a small credit line goes in the footer.

5. **Rounding.**
   - Every converted price rounds to a whole unit of the currency, for example €89 or ¥13,450.
   - The retail price is converted and rounded the same way.
   - The percentage off is still worked out from the USD prices, so it always reads 30%.
   - Whole units also avoid Stripe's special minor-unit rules, such as three-decimal currencies and HUF and TWD needing amounts divisible by 100.

6. **Checkout.**
   - The server action recomputes each line from USD with that day's rate and the same rounding.
   - It sends the result to Stripe Checkout as `price_data` in the visitor's currency, with the amount in minor units: zero-decimal currencies follow Stripe's list.
   - If the rate changed since the bag was shown, the server's amount is the one the checkout page and Stripe show before payment.

7. **Everything else that reads a market** uses the same helper: the header bag, checkout summary, order confirmation, admin sample orders and receipt validation.

8. **Failure.** If the rates source is unreachable and no cached table exists, the store falls back to USD everywhere, including checkout. It never shows a currency it cannot charge.

## Calls made by the builder, for the owner to check

- The rates source is open.er-api.com, with a footer credit. A paid source can replace it later without other changes.
- Prices round to whole units, not .99 endings.
- Rates refresh once a day.
- The footer country list shows every supported country, sorted by name.
- Visitors from countries outside Stripe's currency list see USD.

## Left to the builder

- How the rate table is cached under Next.js 16. Read `node_modules/next/dist/docs/` first.
- The exact Stripe zero-decimal and three-decimal currency lists, from Stripe's currency docs at build time.
- The test plan.
