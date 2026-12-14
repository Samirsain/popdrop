# Christmas edit: festival theme, extra 20% and countdown

Short design, 14 Dec 2026. Approved look: option A (Santa on the POPDROPS scooter).

## Why

Christmas is close. The owner wants a festive category with an extra offer and a live countdown, built so the next festival (New Year, Holi…) is a config change, not a rebuild.

## Goals

- A Christmas edit of 12 picks, chosen for likely sell-through (winter layers, sneakers/boots, gift watches):
  `stussy-8-ball-hoodie`, `fear-of-god-essentials-90s-hoodie`, `carhartt-wip-hooded-sweatshirt-jacket`, `skims-teddy-boxy-zip-up-jacket`, `bardot-petro-cropped-faux-fur-jacket`, `new-balance-9060`, `adidas-samba-og`, `ugg-tasman-ii-men`, `timberland-premium-6-inch-waterproof-boot`, `casio-g-shock-ga2100-1a1`, `timex-waterbury-classic-moon-phase`, `fossil-carlie-mini-28mm`.
- Extra 20% on those picks, stacked on the existing 30%: price × 0.8, so 44% under retail ($100 → $70 → $56). Other products stay at 30%.
- The offer ends 25 Dec 2026, 23:59 IST (`2026-12-25T23:59:59+05:30`). The countdown on the page counts to that moment.
- Look A: a flat, code-drawn Santa riding the orange POPDROPS scooter with a kraft gift box, slow snowfall. Colours: cranberry red, pine green, snow cream, gold; brand orange stays on the scooter and logo.

## Non-goals and anti-goals

- No AI-generated or stock imagery: Santa is SVG/CSS, same hand-made style as `components/delivery-scene.tsx`.
- The whole site does not turn red and green; the festival colours stay inside the band, the edit page and the small card tag.
- No new dependency. No coupon codes.

## Design

- **`lib/festival.ts`:** one festival object: slug, name, end time, extra percent, picks, copy. One helper gives a product's price at a given time; every price read (cards, search, picked-for-you, bag, demo receipt, Stripe, admin sample orders, sort and "under $100") goes through it, so the shown price is the charged price.
- **Server time decides.** Whether the sale is on is worked out on the server per request and passed down; the visitor's clock never changes a price. After the end time the band, tag and edit page disappear and prices go back to 30%, with no deploy.
- **Homepage band** under the hero: Santa scene, "Extra 20% on 12 gift picks", days/hrs/min/sec countdown, "Shop the edit" → `/collections/christmas`.
- **`/collections/christmas`:** the 12 picks, through the existing collections route.
- **Product cards and pages:** a small "Christmas +20%" tag; the "% off" pill shows 44%.
- **Shop promo:** the winter-edit card in `/shop` points to the Christmas edit while the sale runs.
- **Reduced motion:** snow and the scooter bob stop; the countdown still updates (it's information).
- **Accessibility:** text on the red and green meets 4.5:1; the countdown has a text label, and is not announced every second.

## Approaches considered

- **Price helper read everywhere (picked):** one function, correct expiry without a redeploy.
- **Rewrite `price` in the catalog at load:** smaller diff, but the sale would outlive its end date until the server restarts.
- **Coupon at checkout:** the cards would not show the festival price, which works against the offer.

## Left to the builder

The exact band layout on phones, the Santa SVG details, and the edit page heading copy.

## Next festival

Edit `lib/festival.ts` (name, dates, percent, picks, copy). Only the scene art is Christmas-specific.
