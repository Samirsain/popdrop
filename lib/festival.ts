import type { Product } from "./catalog";

/**
 * The running festival. For the next one, change this object (and the illustration and copy in components/home/festival-band.tsx).
 * The server's clock decides whether it is on; prices, the home band and the edit page all switch off at `ends`.
 */
export const festival = {
  slug: "christmas",
  name: "Christmas",
  title: "The Christmas edit.",
  tag: "Christmas +20%",
  ends: Date.parse("2026-12-25T23:59:59+05:30"),
  endsLabel: "25 December, 11:59 pm IST",
  extraOff: 20,
  picks: [
    "new-balance-9060",
    "adidas-samba-og",
    "ugg-tasman-ii-men",
    "timberland-premium-6-inch-waterproof-boot",
    "casio-g-shock-ga2100-1a1",
    "timex-waterbury-classic-moon-phase",
    "fossil-carlie-mini-28mm",
    // The owner added a bag and sunglasses on 19 Dec, so the edit holds what its banner shows.
    "coach-brooklyn-26-shoulder-bag",
    "shady-rays-classic-timber-deep-timber",
    "le-specs-outta-love",
    "blenders-romeo-blackjacket",
    // Action figures. Terrifier 2, TMNT Shredder and the Xenomorph stay out: their sourcing is too tight for the extra 20%.
    "medicom-mafex-no-185-spider-man-classic-costume",
    "bandai-s-h-figuarts-satoru-gojo",
    "medicom-mafex-no-321-superman-hush-renewal",
    "storm-collectibles-street-fighter-6-ryu",
    "mcfarlane-dc-multiverse-superman-vs-mongul-2-pack",
    "medicom-mafex-no-118-carnage-comic-ver",
    "bandai-s-h-figuarts-sukuna",
    "neca-beetlejuice-beetlejuice-matador-beetlejuice-sandworm",
    "mcfarlane-dc-multiverse-batman-who-laughs-the-merciless-2-pack",
    "bandai-s-h-figuarts-inosuke-hashibira",
    "super7-ultimates-godzilla-millennium",
    "hasbro-star-wars-the-black-series-imperial-remnant-at-rt-driver-at-rt",
    "mezco-one-12-collective-bishop",
    "bandai-s-h-figuarts-sanji-romance-dawn",
    "storm-collectibles-mortal-kombat-reptile",
    "bandai-s-h-monsterarts-suko-mothra",
    "bandai-s-h-figuarts-majin-buu-good",
  ],
} as const;

export const festivalOn = (now = Date.now()) => now <= festival.ends;

/** Milliseconds until the festival ends, on the server's clock. */
export const msToEnd = (now = Date.now()) => festival.ends - now;

/** True when a page priced the bag with a festival flag the server no longer agrees with (or sent none). */
export const staleFestive = (priced: unknown, now = Date.now()) => priced !== festivalOn(now);

export const inFestival = (slug: string) => (festival.picks as readonly string[]).includes(slug);

/** USD cents: the extra percentage comes off our price (already 30% under retail) for picks while festive. */
export const salePrice = ({ slug, price }: Pick<Product, "slug" | "price">, festive: boolean) =>
  festive && inFestival(slug) ? Math.round(price * (100 - festival.extraOff) / 100) : price;
