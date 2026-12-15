import { festival, festivalOn, salePrice } from "./festival.ts";

/** The store's aisles. `aisle` is the number on the aisle sign; `image` is the fallback photo for its graphic slot. */
export const categories = [
  { slug: "fashion", aisle: "01", label: "Fashion", image: "carhartt-wip-og-cargo-pant", detail: "Tops and bottoms, men and women", description: "Hoodies, jackets, pants and skirts from Carhartt WIP, adidas, Free People, SKIMS and more." },
  { slug: "sneakers", aisle: "02", label: "Footwear", image: "air-jordan-4-retro-tour-yellow", detail: "Sneakers, runners and boots", description: "Sneakers, runners, boots and slippers from Nike, adidas, New Balance, HOKA, On and more." },
  { slug: "watches", aisle: "03", label: "Watches", image: "casio-g-shock-ga2100-1a1", detail: "Fossil, Casio, Swatch, Timex", description: "Fossil, Casio, Swatch and Timex watches for men and women." },
  { slug: "figures", aisle: "04", label: "Action Figures", image: "medicom-mafex-no-185-spider-man-classic-costume", detail: "MAFEX, S.H.Figuarts, NECA, McFarlane", description: "Collector action figures from Medicom, Bandai, NECA, McFarlane, Mezco, Storm Collectibles, Super7 and Hasbro." },
  { slug: "glasses", aisle: "05", label: "Glasses", image: "sunski-tango", detail: "Ray-Ban, Oakley, QUAY, Sunski, Le Specs", description: "Sunglasses and readers from Ray-Ban, Oakley, QUAY, Sunski, Le Specs, Blenders, Shady Rays and eyebobs." },
] as const;

export type Category = (typeof categories)[number]["slug"];

/** `image` is the swatch/card photo; `images`, when set, is that colour's full gallery. */
export type Colourway = { id: string; label: string; image: string; images?: string[] };

export type Product = {
  slug: string;
  name: string;
  category: Category;
  description: string;
  alt: string;
  price: number;
  compareAt?: number;
  variants?: string[];
  tags: string[];
  photo?: { src: string; by: string; credit: string };
  /** Additional photography for a product without selectable colourways. */
  images?: string[];
  colourways?: Colourway[];
  /** Brand or retailer page the reference price and photo came from. */
  source?: string;
  /** Spec rows shown on the product page, e.g. ["Case size", "30mm"]. */
  details?: [label: string, value: string][];
  /** What the variant choice is called on the product page, when it isn't a size (readers pick a strength). */
  variantLabel?: string;
  /** Local MP4 shown after the photos in the product gallery. */
  video?: string;
};

// Values are integer US cents.
const apparelSizes = ["XS", "S", "M", "L", "XL"];
const sneakerSizes = ["US 5", "US 6", "US 7", "US 8", "US 9", "US 10", "US 11"];

const slugify = (name: string) =>
  name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// [name, description, US retail in dollars, source page, first-test pick]
type Pick = [name: string, description: string, retail: number, source: string, trending?: 1];

/** Real products from the Dec 2026 research PDFs: retail = compare-at, PopDrops price = 30% off. */
const drop = (category: Category, tags: string[], variants: string[] | undefined, picks: Pick[]): Product[] =>
  picks.map(([name, description, retail, source, trending]) => ({
    slug: slugify(name), name, category, description, alt: `${name} product photo`,
    price: Math.round(retail * 70), compareAt: Math.round(retail * 100), variants,
    tags: [...tags, "new", ...(trending ? ["trending"] : [])], source,
  }));

/**
 * /products/<slug>/4x5/1.webp … n.webp; 1 is the card photo. The 4x5 copies are the originals in the folder
 * above, fitted whole into 1000x1250 frames (product centred on its own background, nothing cropped).
 */
const gallery = (slug: string, count: number) => Array.from({ length: count }, (_, i) => `/products/${slug}/4x5/${i + 1}.webp`);
/** /products/<slug>/<id>/4x5/1.webp … n.webp for one colour. */
const colourGallery = (slug: string, id: string, label: string, count: number): Colourway => {
  const images = gallery(`${slug}/${id}`, count);
  return { id, label, image: images[0], images };
};

type Spec = [label: string, value: string];
const skimsSizes = ["XXS", "XS", "S", "M", "L", "XL", "2X", "3X", "4X"];
const gs = (brand: string, ...rest: Spec[]): Spec[] => [["Brand", brand], ...rest];

/** Fashion drop (Dec 2026 upper/bottom wear sheets): [slug, photo count, spec rows, confirmed sizes]. */
const fashionExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["stussy-8-ball-hoodie", 2, gs("Stüssy", ["Colour", "Black"])],
  ["adidas-chinese-new-year-jacket", 7, gs("adidas", ["Style", "KR0295"], ["Colour", "Grey"])],
  ["fear-of-god-essentials-90s-hoodie", 4, gs("Fear of God ESSENTIALS", ["Style", "FALF-MK123"], ["Colour", "Washed Iron Grey"], ["Sizes", "XS–XXXL"]), ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]],
  ["kith-tilden-polo", 5, gs("Kith", ["Style", "KHM033366-001"], ["Colour", "Black"])],
  ["polo-ralph-lauren-striped-logo-rugby", 4, gs("Polo Ralph Lauren", ["Fit", "Classic"])],
  ["carhartt-wip-jace-shirt-jacket", 6, gs("Carhartt WIP", ["Product code", "I037871_01_17"], ["Colour", "Blue (Destroy Wash)"])],
  ["adidas-dill-aop-polar-fleece-jacket", 3, gs("adidas", ["Style", "LI6967"], ["Colour", "Multicolor"])],
  ["adidas-arsenal-spzl-f-c-track-top", 8, gs("adidas", ["Style", "KV4427"], ["Colour", "Blue"])],
  ["carhartt-wip-hooded-sweatshirt-jacket", 6, gs("Carhartt WIP", ["Colour", "Dark Navy (Stone Washed)"])],
  ["adidas-animal-print-essentials-bomber", 7, gs("adidas", ["Style", "LJ4586"], ["Colour", "Aurora Black"])],
  ["free-people-fitted-velvet-military-jacket", 4, gs("Free People", ["Fabric", "Velvet"])],
  ["i-am-gia-vrai-jacket", 5, gs("I.AM.GIA", ["Style", "IAMR-WO35"], ["Colour", "Plum"], ["Sizes", "XXS–XL"]), ["XXS", ...apparelSizes]],
  ["aritzia-claudette-unreal-leather-jacket", 7, gs("Aritzia", ["Style", "128029009"], ["Fabric", "UnReal faux leather"])],
  ["adidas-originals-zebra-faux-fur-jacket", 7, gs("adidas Originals", ["Style", "LI8348"], ["Colour", "Black"])],
  ["abercrombie-slim-zip-faux-suede-jacket", 5, gs("Abercrombie & Fitch", ["Style", "63260837"])],
  ["free-people-blair-faux-suede-sierra-jacket", 5, gs("Free People", ["Style", "FREE-WO970"], ["Colour", "Chocolate Torte"], ["Sizes", "XS–XL"])],
  ["skims-teddy-boxy-zip-up-jacket", 8, gs("SKIMS", ["Colour", "Fog"], ["Sizes", "XXS–4X"]), skimsSizes],
  ["lauren-ralph-lauren-cable-knit-cardigan", 5, gs("Lauren Ralph Lauren", ["Colour", "Lauren Navy"])],
  ["bardot-petro-cropped-faux-fur-jacket", 5, gs("Bardot", ["Style", "BARD-WO168"], ["Colour", "Black"], ["Sizes", "XS–XL"])],
  ["abercrombie-wool-blend-barn-jacket", 5, gs("Abercrombie & Fitch", ["Style", "63616565"])],
  ["carhartt-wip-single-knee-pant", 6, gs("Carhartt WIP", ["Product code", "I032024_89_06"], ["Colour", "Black (Stone Washed)"])],
  ["essentials-textured-nylon-drawstring-pant", 3, gs("Fear of God ESSENTIALS", ["Colour", "Vintage Black"])],
  ["fear-of-god-essentials-classic-fleece-sweatpant", 2, gs("Fear of God ESSENTIALS", ["Style", "RW00357"], ["Colour", "Washed Iron Grey"], ["Sizes", "XS–XXL, 1X–3X"]), ["XS", "S", "M", "L", "XL", "XXL", "1X", "2X", "3X"]],
  ["carhartt-wip-landon-pant", 2, gs("Carhartt WIP", ["Product code", "I032297_3TG_02"], ["Colour", "Hamilton Brown (Rinsed)"])],
  ["polo-ralph-lauren-relaxed-fit-pleated-chino", 4, gs("Polo Ralph Lauren", ["Style", "0040960148"], ["Colour", "Café Tan"], ["Fit", "Relaxed"])],
  ["carhartt-wip-brandon-pant", 6, gs("Carhartt WIP", ["Product code", "I035893_01_01"], ["Colour", "Blue (Rigid)"])],
  ["carhartt-wip-og-cargo-pant", 6, gs("Carhartt WIP", ["Product code", "I037585_89_06"], ["Colour", "Black (Stone Washed)"])],
  ["adidas-arsenal-spzl-f-c-track-pant", 8, gs("adidas", ["Style", "KV4428"], ["Colour", "Blue"])],
  ["carhartt-wip-chase-sweat-pant", 4, gs("Carhartt WIP", ["Product code", "I037458_00M_XX"], ["Colour", "Grey Heather / Gold"])],
  ["adidas-x-song-for-the-mute-adi008-track-pants", 3, gs("adidas x Song for the Mute", ["Style", "LD1953"], ["Colour", "Black"])],
  ["free-people-midnight-mirage-maxi-slip-skirt", 4, gs("Free People", ["Style", "114091192"], ["Colour", "Silver Mist Combo"])],
  ["i-am-gia-mazzie-pant", 6, gs("I.AM.GIA", ["Style", "IAMR-WP78"], ["Colour", "Black"], ["Sizes", "XXS–XXL"]), ["XXS", ...apparelSizes, "XXL"]],
  ["adidas-adilenium-season-6-baggy-denim-pants", 6, gs("adidas", ["Style", "LH1953"], ["Colour", "Black"])],
  ["abercrombie-no-fade-high-rise-wide-leg-trouser-jean", 7, gs("Abercrombie & Fitch", ["Style", "63328437"], ["Colour", "Black"], ["Lengths", "Extra Short–Extra Long"])],
  ["kith-women-crosley-cupro-pant", 5, gs("Kith", ["Style", "KHWA060081-001"], ["Colour", "Black"])],
  ["skims-sweater-knit-cable-straight-leg-pant", 4, gs("SKIMS", ["Style", "BT-PNT-13392W-FOG"], ["Colour", "Fog"], ["Sizes", "XXS–4X"]), skimsSizes],
  ["lauren-ralph-lauren-pleated-jersey-wide-leg-pant", 9, gs("Lauren Ralph Lauren", ["Style", "0079519351"], ["Colour", "Black"])],
  ["bardot-azzura-satin-skirt", 4, gs("Bardot", ["Style", "BARD-WQ87"], ["Colour", "Ivory"], ["Sizes", "US 2–12"]), ["US 2", "US 4", "US 6", "US 8", "US 10", "US 12"]],
  ["abercrombie-sloane-wool-blend-wide-leg-pant", 6, gs("Abercrombie & Fitch", ["Style", "63504017"], ["Colour", "Heathered Gray"])],
] as [string, number, Spec[], string[]?][]).map(([slug, count, details, variants]) =>
  [slug, { images: gallery(slug, count), details, ...(variants && { variants }) }]));

/**
 * Action figures: [slug, photo count, brand, line, franchise, scale, release]. Photos are the brand and retailer galleries in the pack.
 * Where the pack had no clean white shot, photo 1 is the figure cut out of one of them onto white (rembg), so every card reads the same.
 */
const figureExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["medicom-mafex-no-185-spider-man-classic-costume", 9, "Medicom Toy", "MAFEX No.185", "Marvel Comics", "1/12, 6.1 in (15.5 cm)", "Out now"],
  ["bandai-s-h-figuarts-satoru-gojo", 8, "Bandai", "S.H.Figuarts (reissue)", "Jujutsu Kaisen", "6.7 in (17 cm)", "Pre-order"],
  ["medicom-mafex-no-321-superman-hush-renewal", 3, "Medicom Toy", "MAFEX No.321 (renewal)", "DC Comics, Batman: Hush", "6.3 in (16 cm)", "Out now"],
  ["storm-collectibles-street-fighter-6-ryu", 8, "Storm Collectibles", "1/12 scale", "Street Fighter 6", "1/12", "Out now"],
  ["mcfarlane-dc-multiverse-superman-vs-mongul-2-pack", 1, "McFarlane Toys", "DC Multiverse", "DC Comics, The Return of Superman", "7-inch scale; Mongul megafig 9.75 in", "Out now"],
  ["medicom-mafex-no-118-carnage-comic-ver", 4, "Medicom Toy", "MAFEX No.118", "Marvel Comics", "6.3 in (16 cm)", "Out now"],
  ["bandai-s-h-figuarts-sukuna", 10, "Bandai", "S.H.Figuarts (reissue)", "Jujutsu Kaisen", "5.9 in (15 cm)", "Pre-order, est. Feb 2027"],
  ["neca-beetlejuice-beetlejuice-matador-beetlejuice-sandworm", 7, "NECA", "Ultimate 2-pack", "Beetlejuice Beetlejuice", "7-inch scale; Sandworm over 12 in", "Out now"],
  ["mcfarlane-dc-multiverse-batman-who-laughs-the-merciless-2-pack", 8, "McFarlane Toys", "DC Multiverse Collector Edition", "DC Comics, Dark Nights: Metal", "7-inch scale", "Out now"],
  ["bandai-s-h-figuarts-inosuke-hashibira", 11, "Bandai", "S.H.Figuarts (reissue)", "Demon Slayer", "5.5 in (14 cm)", "Out now"],
  ["super7-ultimates-godzilla-millennium", 4, "Super7", "ULTIMATES!", "Godzilla Against Mechagodzilla (Toho)", "8 in tall", "Out now"],
  ["hasbro-star-wars-the-black-series-imperial-remnant-at-rt-driver-at-rt", 11, "Hasbro", "Star Wars The Black Series", "The Mandalorian and Grogu", "6-inch scale, figure and vehicle", "Out now"],
  ["neca-terrifier-2-art-the-clown-little-pale-girl-2-pack", 12, "NECA", "Ultimate 2-pack", "Terrifier 2", "7-inch scale", "Pre-order, est. Dec 2026"],
  ["mezco-one-12-collective-bishop", 5, "Mezco Toyz", "One:12 Collective", "Marvel Comics, X-Men", "1:12, about 17 cm", "Out now"],
  ["bandai-s-h-figuarts-sanji-romance-dawn", 12, "Bandai", "S.H.Figuarts Romance Dawn (reissue)", "One Piece", "6.1 in (15.5 cm)", "Pre-order, est. May 2027"],
  ["storm-collectibles-mortal-kombat-reptile", 4, "Storm Collectibles", "VS Series, exclusive edition", "Mortal Kombat", "1/12, 8 in (20 cm)", "Out now"],
  ["bandai-s-h-monsterarts-suko-mothra", 12, "Bandai", "S.H.MonsterArts", "Godzilla x Kong: The New Empire", "Suko 2.75 in; Mothra wingspan 11.4 in", "Out now"],
  ["neca-tmnt-worms-of-madness-shredder-2-pack", 10, "NECA", "Mirage Comics 2-pack", "Teenage Mutant Ninja Turtles", "7-inch scale", "Out now"],
  ["bandai-s-h-figuarts-majin-buu-good", 9, "Bandai", "S.H.Figuarts", "Dragon Ball Z", "About 6 in (15 cm)", "Out now"],
  ["mezco-one-12-collective-alien-xenomorph-concept-edition", 12, "Mezco Toyz", "One:12 Collective, limited edition", "Alien", "1:12, about 7 in (18 cm)", "Out now"],
] as [string, number, string, string, string, string, string][]).map(([slug, count, brand, line, franchise, scale, release]) =>
  [slug, { images: gallery(slug, count), details: [["Brand", brand], ["Line", line], ["Franchise", franchise], ["Size", scale], ["Release", release]] }]));

/** Glasses: [slug, photo count, brand, style, frame, lens]. Every photo is the brand's studio shot, levelled to white. */
const glassesExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["shady-rays-classic-timber-deep-timber", 3, "Shady Rays", "Wayfarer, unisex", "Deep Timber matte woodgrain", "Warm grey, Colorush polarized"],
  ["quay-high-key-extra-large-polarized", 2, "QUAY", "Oversized wire aviator, unisex", "Black metal", "Fade, polarized"],
  ["blenders-millenia-dx-orchid-cloud", 5, "Blenders", "Frameless wraparound shield, unisex", "Gloss milky orchid", "Lavender champagne mirror, polarized"],
  ["le-specs-outta-love", 3, "Le Specs", "Slimline '90s oval, unisex", "Tortoiseshell", "Green mono, not polarized"],
  ["quay-nightfall-medium", 3, "QUAY", "Rimless one-piece shield, unisex", "Black", "Smoke, not polarized"],
  ["blenders-romeo-blackjacket", 5, "Blenders", "Square, unisex", "Gloss black", "Smoke, polarized"],
  ["ray-ban-54mm-polarized-wayfarer", 1, "Ray-Ban", "Wayfarer, 54mm, unisex", "Black", "Polarized"],
  ["oakley-holbrook-matte-grenache", 1, "Oakley", "Holbrook square, 57mm", "Matte Grenache", "Plutonite, 100% UV protection"],
  ["le-specs-dream-boat", 3, "Le Specs", "Oversized flat-top aviator, unisex", "Cocoa", "Light brown mono, not polarized"],
  ["blenders-metal-millenia-prime-21-gold", 5, "Blenders", "Metal shield, unisex", "Matte gold, tortoise temple tips", "Gold mirror, polarized"],
  ["shady-rays-aviator-elite-black-stealth", 3, "Shady Rays", "Aviator, unisex", "Matte black metal, flex-fit arms", "Grey, Pro polarized"],
  ["shady-rays-x-series-black-glacier", 3, "Shady Rays", "Sport wrap, unisex", "Matte black", "Ice-blue mirror, Pro polarized"],
  ["sunski-tango", 3, "Sunski", "Modern square, narrow fit", "Black", "Slate, Helio polarized"],
  ["sunski-tera", 3, "Sunski", "Round alpine, removable magnetic side shields", "Tortoise", "Forest green, Helio polarized"],
  ["sunski-paladino", 3, "Sunski", "Double-brow oversized aviator, wide fit", "Black", "Indigo, Helio polarized"],
  ["sunski-treeline", 3, "Sunski", "Alpine, removable sun shields", "Black", "Slate, Helio polarized"],
  ["sunski-minette", 3, "Sunski", "Oversized vintage", "Tortoise", "Slate, Helio polarized"],
  ["le-specs-poseidon-deux-polarized", 3, "Le Specs", "Metal '90s oval, unisex", "Gold", "Brown mono, polarized"],
  ["le-specs-pilferer", 3, "Le Specs", "Shrunken rectangle, unisex", "Cocoa", "Brown mono, not polarized"],
  ["eyebobs-in-cahoots-readers", 3, "eyebobs", "Angular square readers, unisex", "Milky black, grey and amber acetate", "Clear reading lenses"],
] as [string, number, string, string, string, string][]).map(([slug, count, brand, style, frame, lens]) =>
  [slug, { images: gallery(slug, count), details: [["Brand", brand], ["Style", style], ["Frame", frame], ["Lens", lens]] }]));
// ponytail: the strengths eyebobs usually stocks; the pack only says 0.00 to 4.00, so confirm the list before taking orders.
glassesExtras["eyebobs-in-cahoots-readers"] = { ...glassesExtras["eyebobs-in-cahoots-readers"], variantLabel: "Strength",
  variants: ["0.00", "+1.00", "+1.25", "+1.50", "+1.75", "+2.00", "+2.25", "+2.50", "+2.75", "+3.00", "+3.25", "+3.50", "+4.00"] };

/** Full photo sets, copy and specs, added product by product. */
const productExtras: Record<string, Partial<Product>> = {
  ...fashionExtras,
  ...figureExtras,
  ...glassesExtras,
  "fossil-carraway-30mm": {
    description: "Carraway takes its cues from mid-century dress watches. The rectangular gold-tone stainless steel case curves to sit close to the wrist, and the two-layered dial with Roman numerals reads at a glance. The brown croco-embossed leather strap has a soft nubuck lining and softens with wear. Quartz movement means no winding. Fine in the rain and while washing hands; not made for diving.",
    images: gallery("fossil-carraway-30mm", 4),
    details: [["Model", "FS6011"], ["Movement", "Quartz three-hand"], ["Case", "30mm, gold-tone stainless steel"], ["Strap", "Brown croco-embossed leather, nubuck lining"], ["Strap width", "22mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "casio-g-shock-ga2100-1a1": {
    description: "An all-black analog-digital G-SHOCK with an octagonal bezel that traces back to the first DW-5000C. The case is a rigid carbon fiber-reinforced resin, which keeps it 11.8mm thin and 51g light while staying shock resistant. Simple, tough and easy to wear every day.",
    images: gallery("casio-g-shock-ga2100-1a1", 6),
    details: [["Model", "GA-2100-1A1"], ["Display", "Analog-digital"], ["Case", "Carbon fiber-reinforced resin"], ["Case size", "48.5 × 45.4 × 11.8mm"], ["Weight", "51g"], ["Water resistance", "20 bar"], ["Shock resistant", "Yes"], ["Battery", "SR726W × 2, approx. 3 years"]],
  },
  "casio-edifice-efb730d": {
    description: "A motorsport-inspired EDIFICE chronograph with bold index bars and the classic 3-6-9 subdial layout. The compact stainless steel case, sapphire crystal and solid steel bracelet take it from weekends to meetings.",
    colourways: [
      colourGallery("casio-edifice-efb730d", "efb-730d-3av", "Green dial · EFB-730D-3AV", 1),
      colourGallery("casio-edifice-efb730d", "efb-730d-2av", "Blue dial · EFB-730D-2AV", 6),
    ],
    details: [["Movement", "Quartz chronograph"], ["Dial", "3-6-9 subdials"], ["Crystal", "Sapphire"], ["Case", "Stainless steel"], ["Band", "Stainless steel bracelet"], ["Water resistance", "10 bar"]],
  },
  "swatch-what-if-see-thru-black": {
    description: "A square watch from Swatch's WHAT IF…JELLY? collection. The matte transparent biosourced case and edge-to-edge glass show off a black dial with glow-in-the-dark red and blue hands, a yellow seconds hand and a day-date window at 3 o'clock. The matte transparent strap has a black underside.",
    images: gallery("swatch-what-if-see-thru-black", 4),
    details: [["Model", "SO38K700"], ["Movement", "Quartz"], ["Case", "33mm square, transparent biosourced material"], ["Display", "Day-date window"], ["Strap", "Matte transparent with black underside"], ["Water resistance", "2 bar"]],
  },
  "timex-waterbury-classic-moon-phase": {
    description: "The Waterbury Classic with a quartz moon phase that tracks the lunar cycle in a sub-dial above 6 o'clock. A blue sunray dial with full Arabic numerals and luminous hands sits under mineral glass, in a 40mm stainless steel case on a brushed and polished steel bracelet.",
    images: gallery("timex-waterbury-classic-moon-phase", 5),
    details: [["Model", "TW2W75700"], ["Movement", "Quartz analog, moon phase"], ["Case", "40mm × 10mm, brushed/polished stainless steel"], ["Dial", "Blue sunray, full Arabic numerals"], ["Crystal", "Mineral"], ["Bracelet", "Stainless steel, 20mm, deployant clasp"], ["Fits wrist", "142–205mm (5.6–8.1in)"], ["Weight", "122.3g"], ["Water resistance", "50m"], ["Battery", "SR621SW"]],
  },
  "fossil-neutra-chronograph": {
    description: "Neutra takes its clean lines and balanced proportions from mid-century architecture. A bold 44mm gold-tone stainless steel case with brushed and polished finishes frames a black sunray dial with symmetrical chronograph sub-dials, in an extra-thin profile. Quartz movement, no winding.",
    images: gallery("fossil-neutra-chronograph", 4),
    details: [["Model", "FS6093"], ["Movement", "Quartz chronograph"], ["Case", "44mm, gold-tone stainless steel, extra-thin"], ["Dial", "Black sunray"], ["Bracelet", "Gold-tone stainless steel"], ["Strap width", "22mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "swatch-pacific-sea-nettle": {
    description: "A diving watch from Swatch's SCUBAQUA collection. The transparent orange dial has white printed indexes and numerals, orange hour and minute hands and a dark blue seconds hand, all glowing in the dark under biosourced glass. The case pairs matte white Bioceramic with shiny transparent orange biosourced material, finished with a printed orange bezel.",
    images: gallery("swatch-pacific-sea-nettle", 4),
    details: [["Model", "SSCU09O100"], ["Collection", "SCUBAQUA"], ["Movement", "Quartz"], ["Case", "44mm, Bioceramic and biosourced material"], ["Dial", "Transparent orange, glow-in-the-dark hands"], ["Glass", "Biosourced"], ["Water resistance", "10 bar"]],
  },
  "timex-t80": {
    description: "A throwback to the '80s and to Timex's first digital watches. The polished silver-tone 34mm case holds a retro display with date, stopwatch, a customizable alarm and INDIGLO backlight for reading the time in the dark, on a stainless steel bracelet with a self-adjusting clasp.",
    images: gallery("timex-t80", 6),
    details: [["Model", "TW2R79300"], ["Movement", "Quartz digital"], ["Functions", "Date, stopwatch, alarm, INDIGLO backlight"], ["Case", "34mm × 10mm, silver-tone resin"], ["Crystal", "Acrylic"], ["Bracelet", "Stainless steel, 18mm, self-adjust clasp"], ["Fits wrist", "142–205mm (5.6–8.1in)"], ["Weight", "53.13g"], ["Water resistance", "30m (splash only)"], ["Battery", "CR2016"]],
  },
  "casio-g-shock-dw5610su-3": {
    description: "A square G-SHOCK from the DW-5600 family in olive green. Its bezel is molded in two layers of different colours, olive outside with a black frame around the display, from a lineup of practical, utilitarian colours made to go with streetwear. Shock resistant, with alarm, stopwatch and an Illuminator backlight.",
    images: gallery("casio-g-shock-dw5610su-3", 6),
    details: [["Model", "DW-5610SU-3"], ["Series", "DW-5600"], ["Display", "Digital"], ["Functions", "Alarm, stopwatch, backlight"], ["Case size", "48.9 × 43.8 × 13.5mm"], ["Weight", "52g"], ["Water resistance", "20 bar"], ["Battery", "CR2016, approx. 2 years"]],
  },
  "swatch-neon-to-the-max": {
    description: "An oversized retro chronograph from the Swatch NEON collection, inspired by the collectable '90s Swatch Chrono GRAND PRIX SCJ101. A multi-colour neon dial and bright yellow biosourced case, loop and buckle stand out against a dark blue biosourced strap.",
    images: gallery("swatch-neon-to-the-max", 5),
    details: [["Model", "SB06J100"], ["Collection", "Swatch NEON"], ["Movement", "Quartz"], ["Case", "47mm, yellow biosourced material"], ["Dial", "Multi-colour neon"], ["Strap", "Dark blue biosourced, yellow loop and buckle"], ["Water resistance", "3 bar"]],
  },
  "fossil-minimalist": {
    description: "Clean, mid-century-inspired design with only the essentials: a cream satin dial with stick indices and three hands in a slim 44mm stainless steel case that slides under a shirt cuff. The brown leather strap goes with black, navy or grey. Quartz movement, no winding.",
    images: gallery("fossil-minimalist", 2),
    details: [["Model", "FS5439"], ["Movement", "Quartz three-hand"], ["Case", "44mm, stainless steel, slim"], ["Dial", "Cream satin, stick indices"], ["Strap", "Brown leather"], ["Strap width", "22mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "fossil-neutra-chronograph-leather": {
    description: "Fossil's mid-century-inspired chronograph on a rich brown leather strap. A 44mm gold-tone stainless steel case frames a sunray dial with Roman numerals, chronograph sub-dials and a date window. Quartz movement, no winding, and a quick-release strap for easy swaps.",
    images: gallery("fossil-neutra-chronograph-leather", 7),
    details: [["Model", "FS6162"], ["Movement", "Quartz chronograph"], ["Case", "44mm, gold-tone stainless steel"], ["Dial", "Sunray, Roman numerals, date"], ["Strap", "Brown leather, quick release"], ["Strap width", "22mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "swatch-c-black": {
    description: "A bold, all-black Big Bold watch with a 47mm case in silky-smooth Bioceramic. The fully biosourced design opens up the dial to show the movement inside.",
    images: gallery("swatch-c-black", 5),
    details: [["Model", "SB03B100"], ["Collection", "Big Bold"], ["Movement", "Quartz, visible through the dial"], ["Case", "47mm, Bioceramic"], ["Materials", "Fully biosourced"], ["Water resistance", "3 bar"]],
  },
  "peanuts-x-timex-expedition-beagle-scout": {
    description: "Celebrating 50 years of the Beagle Scouts, this Timex Expedition puts Snoopy and Woodstock on a white dial with full Arabic numerals and a date window. Luminescent hands and an INDIGLO backlight make it easy to read on a night out camping, and the fabric fast-wrap strap goes on in seconds.",
    images: gallery("peanuts-x-timex-expedition-beagle-scout", 6),
    details: [["Model", "TW4B29100"], ["Movement", "Quartz analog"], ["Case", "38mm × 10.5mm, black matte resin"], ["Dial", "White, Peanuts artwork, full Arabic numerals"], ["Crystal", "Acrylic"], ["Strap", "Black fabric, hook-and-loop, 20mm"], ["Fits wrist", "150–205mm (5.9–8.1in)"], ["Weight", "31.5g"], ["Water resistance", "100m"], ["Battery", "CR2016"]],
  },
  "swatch-olive-rush": {
    description: "A chronograph from Swatch ESSENTIALS with a textured black dial, white numerals and a light blue and white minute track. Dark green sub-dials, glow-in-the-dark light blue hands, a white chrono seconds hand and a date window at 3 o'clock sit in a matte black case, on a dark green strap.",
    images: gallery("swatch-olive-rush", 4),
    details: [["Model", "SUSB421"], ["Collection", "Swatch ESSENTIALS"], ["Movement", "Quartz chronograph"], ["Case", "42mm, matte black"], ["Dial", "Textured black, dark green sub-dials, date"], ["Strap", "Dark green"], ["Water resistance", "3 bar"]],
  },
  "bobs-burgers-x-fossil-belcher-family": {
    description: "A limited-edition Bob's Burgers x Fossil watch. Bob, Linda, Tina, Gene and Louise peek up from the bottom of the parchment dial, with flying-burger artwork on the sub-seconds dial and a Fossil logo drawn in the show's style. The stainless steel case is etched with its limited-edition number and sits on a brown leather strap with ketchup-red and mustard-yellow accents. Comes in a burger-shaped tin.",
    images: gallery("bobs-burgers-x-fossil-belcher-family", 7),
    details: [["Model", "LE1260"], ["Edition", "Limited, individually numbered"], ["Movement", "Quartz three-hand"], ["Case", "40mm, stainless steel"], ["Dial", "Parchment, Belcher family artwork"], ["Strap", "Brown leather, red and yellow accents"], ["Water resistance", "5 ATM"], ["Packaging", "Burger-shaped collector tin"]],
  },
  "swatch-its-time": {
    description: "A Swatch ESSENTIALS chronograph with a light grey dial in multi-coloured print, a visible calendar wheel and a date window at 4 o'clock. Glow-in-the-dark dark blue hands and a light blue chrono seconds hand sit in a matte white case with a blue bezel, on a blue strap whose loop reads \"It's time!\".",
    images: gallery("swatch-its-time", 6),
    details: [["Model", "SUSM409"], ["Collection", "Swatch ESSENTIALS"], ["Movement", "Quartz chronograph"], ["Case", "42mm, matte white"], ["Dial", "Light grey, visible calendar wheel, date"], ["Strap", "Blue"], ["Water resistance", "3 bar"]],
  },
  "casio-g-shock-ga100-1a1": {
    description: "An all-black analog-digital G-SHOCK with four LCD displays and large, lightweight aluminium hour and minute hands laid out symmetrically across the face. It adds a 1/1000-second stopwatch with a speedometer and JIS class-1 magnetic resistance to G-SHOCK toughness.",
    images: gallery("casio-g-shock-ga100-1a1", 1),
    details: [["Model", "GA-100-1A1"], ["Display", "Analog-digital, four LCDs"], ["Functions", "1/1000-sec stopwatch, speedometer"], ["Magnetic resistance", "JIS class 1"], ["Case size", "55 × 51.2 × 16.9mm"], ["Weight", "70g"], ["Battery", "CR1220, approx. 2 years"]],
  },
  "swatch-checkpoint-black": {
    description: "An all-black Big Bold Chrono with its start/stop pusher placed at 2 o'clock. The dial carries Swatch's signature checker pattern in a mix of matte and shiny finishes, in a 47mm case on a black silicone strap. Swiss made.",
    images: gallery("swatch-checkpoint-black", 5),
    details: [["Model", "SB02B400"], ["Collection", "Big Bold Chrono"], ["Movement", "Quartz chronograph"], ["Case", "47mm, black"], ["Dial", "Checker pattern, matte and shiny"], ["Strap", "Black silicone"], ["Water resistance", "3 bar"]],
  },
  "fossil-raquel-mini-18mm": {
    description: "A petite take on Fossil's bestselling Raquel, sized for smaller wrists. The small rectangular gold-tone stainless steel case frames a white satin dial with three hands, on a narrow gold-tone bracelet that wears like jewellery and closes with a double-press deployant buckle.",
    images: gallery("fossil-raquel-mini-18mm", 5),
    video: "/products/fossil-raquel-mini-18mm/video.mp4",
    details: [["Model", "ES5467"], ["Movement", "Quartz three-hand"], ["Case", "18mm, rectangular, gold-tone stainless steel"], ["Dial", "White satin"], ["Bracelet", "Gold-tone stainless steel, double-press deployant buckle"], ["Strap width", "10mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "fossil-harlow-27mm": {
    description: "Harlow takes its octagonal case from an archival Fossil design, like a vintage heirloom found at an estate sale. A textured cream dial with a linear pattern and Roman numerals sits on a polished two-tone stainless steel five-link bracelet that pairs with both silver and gold jewellery. Slim enough to layer and stack.",
    images: gallery("fossil-harlow-27mm", 7),
    details: [["Model", "ES5362"], ["Movement", "Quartz three-hand"], ["Case", "27mm, octagonal, two-tone stainless steel"], ["Dial", "Textured cream, Roman numerals"], ["Bracelet", "Two-tone stainless steel, five-link"], ["Strap width", "16mm, interchangeable"], ["Water resistance", "3 ATM"]],
  },
  "timex-cavatina-19mm": {
    description: "The redesigned Cavatina keeps its petite roots: a polished 19mm gold-tone oval case under a gently domed mineral crystal, with full Roman numerals on a clean white dial. It sits on a two-tone stainless steel bracelet with removable links and a jewellery clasp.",
    images: gallery("timex-cavatina-19mm", 5),
    details: [["Model", "TW2Y26800"], ["Movement", "Quartz analog"], ["Case", "19mm × 8mm oval, polished gold-tone brass"], ["Dial", "White, full Roman numerals"], ["Crystal", "Domed mineral"], ["Bracelet", "Two-tone stainless steel, removable links, jewellery clasp"], ["Fits wrist", "135–190mm (5.3–7.5in)"], ["Weight", "36.55g"], ["Water resistance", "30m (splash only)"], ["Battery", "SR516SW"]],
  },
  "fossil-carlie-mini-28mm": {
    description: "Carlie Mini wears like jewellery: a round 28mm gold-tone stainless steel case with a redesigned '90s-inspired T-bar, on a chain-link bracelet made to layer with the bracelets you already love. The silver sunray dial mixes Roman numerals and stick indices with luminous hands.",
    images: gallery("fossil-carlie-mini-28mm", 7),
    details: [["Model", "ES5329"], ["Movement", "Quartz three-hand"], ["Case", "28mm, round, gold-tone stainless steel"], ["Dial", "Silver sunray, Roman numerals and sticks, luminous hands"], ["Bracelet", "Gold-tone stainless steel chain link, T-bar"], ["Water resistance", "5 ATM"]],
  },
  "swatch-what-if-see-thru-mint": {
    description: "A square watch from Swatch's WHAT IF…JELLY? collection. The matte transparent biosourced case and edge-to-edge glass show off a turquoise dial with glow-in-the-dark pink hands, a white seconds hand and a day-date window at 3 o'clock. The matte transparent strap has a turquoise underside.",
    images: gallery("swatch-what-if-see-thru-mint", 4),
    details: [["Model", "SO38K702"], ["Movement", "Quartz"], ["Case", "33mm square, transparent biosourced material"], ["Display", "Day-date window"], ["Strap", "Matte transparent with turquoise underside"], ["Water resistance", "2 bar"]],
  },
  "fossil-raquel-23mm-date": {
    description: "Raquel's slim rectangular case takes its lines from New York's brownstones and vintage cocktail watches. A silver satin dial with Roman numerals and a discreet date window sits in a 23mm gold-tone stainless steel case with polished and brushed finishes, on a matching bracelet that wears like jewellery.",
    images: gallery("fossil-raquel-23mm-date", 6),
    details: [["Model", "ES5220"], ["Movement", "Quartz three-hand, date"], ["Case", "23mm, rectangular, gold-tone stainless steel"], ["Dial", "Silver satin, Roman numerals, date window"], ["Bracelet", "Gold-tone stainless steel"], ["Strap width", "12mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "timex-addison-23mm": {
    description: "A petite 23mm square watch with a beveled bezel and an all-polished gold-tone finish. Polished hands and Roman numeral markers sit on a clean white dial under mineral glass, on a gold-tone stainless steel bracelet with a deployant clasp.",
    images: gallery("timex-addison-23mm", 5),
    details: [["Model", "TW2Y23700"], ["Movement", "Quartz analog"], ["Case", "23mm × 8mm square, polished gold-tone brass"], ["Dial", "White, Roman numerals"], ["Crystal", "Mineral"], ["Bracelet", "Gold-tone stainless steel, 12mm, deployant clasp"], ["Fits wrist", "135–190mm (5.3–7.5in)"], ["Weight", "56.26g"], ["Water resistance", "30m (splash only)"], ["Battery", "SR626SW"]],
  },
  "fossil-scarlette-mini-20mm": {
    description: "A petite 20mm watch with a silver sunray dial and gold-tone hands, framed by a polished silver-tone stainless steel case with a gold-tone fluted bezel. The two-tone bracelet mixes silver and gold links and closes with a double-press deployant buckle.",
    images: gallery("fossil-scarlette-mini-20mm", 5),
    details: [["Model", "ES5473"], ["Movement", "Quartz three-hand"], ["Case", "20mm, silver-tone stainless steel, gold-tone bezel"], ["Dial", "Silver sunray, gold-tone hands"], ["Bracelet", "Two-tone stainless steel, double-press deployant buckle"], ["Strap width", "10mm, interchangeable"], ["Water resistance", "5 ATM"]],
  },
  "casio-g-shock-gmap2100-7a": {
    description: "The slimmest G-SHOCK, sized for smaller wrists. It takes the octagonal analog-digital look of the GA2100 in classic white, with a slimmer bezel, smaller face and shorter band. Bezel and band are made from bio-based resin from renewable sources, and an LED light helps in the dark.",
    images: gallery("casio-g-shock-gmap2100-7a", 6),
    details: [["Model", "GMA-P2100-7A"], ["Display", "Analog-digital, LED light"], ["Case size", "46 × 40.2 × 11.2mm"], ["Weight", "40g"], ["Bezel and band", "Bio-based resin, white"], ["Shock resistant", "Yes"], ["Battery", "CR1025, approx. 3 years"]],
  },
  "air-jordan-4-retro-tour-yellow": {
    description: "After two decades, the AJ4 \"Tour Yellow\" is back for the first time. A premium white leather upper sits on a speckled Tour Yellow midsole, with black and Dark Blue Grey accents completing the original colour scheme.",
    images: gallery("air-jordan-4-retro-tour-yellow", 8),
    variants: ["US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 12.5", "US 13", "US 14", "US 15", "US 16", "US 17", "US 18"],
    details: [["Style", "IO2463-102"], ["Colour", "White / Dark Blue Grey / Black / Tour Yellow"], ["Upper", "Premium white leather"], ["Midsole", "Speckled Tour Yellow"], ["Sizes", "Men's US 7–18"]],
  },
  "new-balance-9060": {
    description: "The 9060 reworks the classic 99X series with the futuristic, visible-tech look of the Y2K era. Sway bars borrowed from the 990 stretch across the whole upper for a sense of motion, while wavy lines and a scaled-up, sculpted pod midsole put the ABZORB and SBS cushioning on show.",
    images: gallery("new-balance-9060", 8),
    video: "/products/new-balance-9060/video.mp4",
    details: [["Style", "U9060BLK"], ["Colour", "Black with Castlerock and Rain Cloud"], ["Fit", "Unisex"], ["Cushioning", "ABZORB and SBS"], ["Midsole", "Sculpted pod"]],
  },
  "hoka-clifton-11": {
    description: "HOKA's go-to trainer for daily miles, now in its 11th version. A cushy compression-molded EVA midsole and a smooth MetaRocker keep the ride effortless, under an elevated engineered mesh upper with reflective details, 3D silicone touchpoints and a double-lace lock that helps stop the tongue from slipping.",
    images: gallery("hoka-clifton-11", 1),
    details: [["Colour", "Antique Olive / River Rock Grey"], ["Upper", "Engineered mesh, 3D silicone print, reflective details"], ["Midsole", "Compression-molded EVA, smooth MetaRocker"], ["Support", "Rearfoot Active Foot Frame"], ["Outsole", "Durable abrasion rubber"], ["Sockliner", "Open cell"], ["Lacing", "Double-lace lock"]],
  },
  "on-cloud-6-men": {
    description: "On's all-day signature shoe, upgraded in shape and structure for more comfort, cushioning and stability. Zero-Gravity CloudTec cushions every step and a Speedboard adds support, while a wider opening, new sockliner and stronger heel make it easy to slip on. The Helion foam is bio-attributed, replacing at least 36% of fossil-based EVA content with renewable feedstock.",
    images: gallery("on-cloud-6-men", 6),
    details: [["Colour", "Ash / Cinder"], ["Cushioning", "Zero-Gravity CloudTec, Helion foam"], ["Support", "Speedboard"], ["Lacing", "Speed lacing"], ["Heel-to-toe drop", "8mm"], ["Weight", "267g"]],
  },
  "asics-gel-kayano-14": {
    description: "The GEL-KAYANO 14 returns with its late-2000s look, a nod to ASICS's long-running GEL-KAYANO series. Based on the original 2008 tooling and rebuilt with updated materials, it was the first shoe in the line designed by someone other than Toshikazu Kayano. GEL technology underfoot absorbs impact.",
    images: gallery("asics-gel-kayano-14", 4),
    video: "/products/asics-gel-kayano-14/video.mp4",
    variants: ["US 3.5", "US 4", "US 4.5", "US 5", "US 5.5", "US 6", "US 6.5", "US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 13", "US 14"],
    details: [["Style", "1203A537.026"], ["Colour", "Carrier Grey / Black"], ["Fit", "Unisex, standard width"], ["Cushioning", "GEL technology"], ["Sizes", "US 3.5–14 (men's sizing)"]],
  },
  "nike-air-force-1-07": {
    description: "The court icon in black leather with a white Swoosh. Classic details and materials keep it timeless and easy to wear, and Nike Air units still cushion every step.",
    images: gallery("nike-air-force-1-07", 8),
    variants: ["US 3.5", "US 4", "US 4.5", "US 5", "US 5.5", "US 6", "US 6.5", "US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 12.5", "US 13", "US 14", "US 15"],
    details: [["Style", "FZ0627-010"], ["Colour", "Black / Black / White"], ["Cushioning", "Nike Air"], ["Sizes", "Men's US 3.5–15"]],
  },
  "timberland-premium-6-inch-waterproof-boot": {
    description: "The original Timberland boot, in Wheat. Seam-sealed waterproof construction keeps feet dry and 400 grams of lightweight PrimaLoft insulation keeps them warm. It's made with Premium Timberland leather, with a removable anti-fatigue footbed and a supportive steel shank for all-day comfort. Runs large: size down half a size, or a full size if you wear 12 or larger.",
    images: gallery("timberland-premium-6-inch-waterproof-boot", 7),
    details: [["Style", "TB110061713"], ["Colour", "Wheat nubuck"], ["Upper", "Premium Timberland leather"], ["Waterproofing", "Seam-sealed"], ["Insulation", "400g PrimaLoft"], ["Footbed", "Removable, anti-fatigue"], ["Support", "Steel shank"], ["Width", "Medium"], ["Fit", "Runs large, size down ½"]],
  },
  "adidas-samba-og": {
    description: "Born on the football pitch, the Samba became a street-style icon. It stays true to its roots with a low-profile soft leather upper, suede overlays and a gum sole. True to size.",
    images: gallery("adidas-samba-og", 11),
    variants: ["US 4.5", "US 5", "US 5.5", "US 6", "US 6.5", "US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 12.5", "US 13", "US 13.5", "US 14", "US 14.5", "US 15", "US 15.5", "US 16", "US 17", "US 18", "US 19", "US 20"],
    details: [["Style", "B75806"], ["Colour", "Cloud White / Core Black / Gum"], ["Upper", "Soft leather, suede overlays"], ["Outsole", "Gum rubber"], ["Fit", "Unisex, true to size"], ["Sizes", "Men's US 4.5–20"]],
  },
  "ugg-tasman-ii-men": {
    description: "UGG's Tasman II slipper-clog for men in all black, with a suede upper and the signature braided Tasman trim around the collar. Slips on easily and works indoors or out on a rugged sole.",
    images: gallery("ugg-tasman-ii-men", 4),
    variants: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12", "US 13", "US 14", "US 15"],
    details: [["Colour", "Black"], ["Upper", "Suede, braided Tasman collar"], ["Style", "Slip-on clog"], ["Width", "D – Medium"], ["Sizes", "Men's US 7–15, whole sizes"]],
  },
  "nike-dunk-low-retro": {
    description: "A classic you can always count on. The Dunk Low pairs its iconic colour blocking with premium materials and plush padding for lasting comfort, here in soft blue with a Midnight Navy Swoosh, red heel tab details and a gum sole.",
    images: gallery("nike-dunk-low-retro", 7),
    variants: ["US 6", "US 6.5", "US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 12.5", "US 13", "US 14", "US 15"],
    details: [["Style", "IV6349-401"], ["Colour", "Soft Blue / Summit White / University Red / Midnight Navy"], ["Outsole", "Gum rubber"], ["Sizes", "Men's US 6–15"]],
  },
  "new-balance-530": {
    description: "The original MR530 paired turn-of-the-millennium style with the reliability of a high-mileage running shoe. The reissued 530 brings that design into everyday wear: a segmented ABZORB midsole under a classic mesh upper with synthetic overlays in sweeping, high-tech curves. Most people go down half a size.",
    images: gallery("new-balance-530", 5),
    details: [["Style", "MR530ASM"], ["Colour", "Turtledove with Angora and Mushroom"], ["Fit", "Unisex, most go down ½ size"], ["Upper", "Mesh with synthetic overlays"], ["Cushioning", "Segmented ABZORB midsole"]],
  },
  "hoka-bondi-9": {
    description: "One of the hardest-working shoes in HOKA's lineup, built for peak plushness on everyday miles. The Bondi 9 adds stack height and a new premium foam midsole for a soft, resilient ride, with a 3D molded collar, a structured knit upper with zonal breathability, and Durabrasion rubber on high-wear zones.",
    images: gallery("hoka-bondi-9", 1),
    details: [["Colour", "Alabaster / Birch"], ["Cushioning", "Premium foam midsole, max stack"], ["Upper", "Structured knit, zonal breathability"], ["Collar", "3D molded"], ["Outsole", "Durabrasion rubber"]],
  },
  "on-cloud-6-women": {
    description: "On's all-day signature shoe, upgraded in shape and structure for more comfort, cushioning and stability. Zero-Gravity CloudTec cushions every step and a Speedboard adds support, while a wider opening, new sockliner and stronger heel make it easy to slip on. The Helion foam is bio-attributed, replacing at least 36% of fossil-based EVA content with renewable feedstock.",
    images: gallery("on-cloud-6-women", 6),
    details: [["Colour", "Ether / Tyrian"], ["Cushioning", "Zero-Gravity CloudTec, Helion foam"], ["Support", "Speedboard"], ["Lacing", "Speed lacing"], ["Heel-to-toe drop", "8mm"], ["Weight", "216g"]],
  },
  "adidas-gazelle-indoor": {
    description: "An iconic adidas Originals low-top for effortless everyday style, in Core Black with white 3-Stripes, gold Gazelle lettering and a translucent gum sole. True to size.",
    images: gallery("adidas-gazelle-indoor", 8),
    video: "/products/adidas-gazelle-indoor/video.mp4",
    variants: ["US 5", "US 5.5", "US 6", "US 6.5", "US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 12.5", "US 13", "US 13.5", "US 14", "US 14.5", "US 15"],
    details: [["Style", "JI2060"], ["Colour", "Core Black / Cloud White / Gum"], ["Outsole", "Gum rubber"], ["Fit", "True to size"], ["Sizes", "Men's US 5–15"]],
  },
  "nike-dunk-low": {
    description: "Created for the hardwood and taken to the streets, the '80s basketball icon returns with shined overlays in White and Rose Whisper. The classic hoops design brings vintage style back, while a padded, low-cut collar keeps it comfortable all day. Fits large: order half a size down.",
    images: gallery("nike-dunk-low", 8),
    variants: ["W 5", "W 5.5", "W 6", "W 6.5", "W 7", "W 7.5", "W 8", "W 8.5", "W 9", "W 9.5", "W 10", "W 10.5", "W 11", "W 11.5", "W 12"],
    details: [["Style", "DD1503-118"], ["Colour", "White / Rose Whisper"], ["Collar", "Padded, low-cut"], ["Fit", "Runs large, size down ½"], ["Sizes", "Women's US 5–12"]],
  },
  "nike-air-force-1-07-wnba-all-star-weekend": {
    description: "Comfortable, durable and timeless. This women's Air Force 1 '07 wears a cosmic chrome look made to light the way for the next generation of hoopers, pairing the classic silhouette with durable leather and textile for a crisp finish. Fits large: order half a size down.",
    images: gallery("nike-air-force-1-07-wnba-all-star-weekend", 8),
    variants: ["W 5", "W 5.5", "W 6", "W 6.5", "W 7", "W 7.5", "W 8", "W 8.5", "W 9", "W 9.5", "W 10", "W 10.5", "W 11", "W 11.5", "W 12"],
    details: [["Style", "IV5686-001"], ["Colour", "Chrome / Pure Platinum / Lagoon Pulse / Fuchsia Glow"], ["Upper", "Leather and textile"], ["Cushioning", "Nike Air"], ["Fit", "Runs large, size down ½"], ["Sizes", "Women's US 5–12"]],
  },
};

const realProducts: Product[] = [
  ...drop("fashion", ["men", "tops"], apparelSizes, [
    ["Stüssy 8 Ball Hoodie", "Relaxed black fleece hoodie with screen-printed 8 Ball graphics on the front and back.", 130, "https://www.stussy.com/products/1925103-8-ball-hoodie-black?variant=67803038285920", 1],
    ["adidas Chinese New Year Jacket", "Grey heritage sportswear jacket with traditional knot closures.", 150, "https://www.adidas.com/us/chinese-new-year-jacket/KR0295.html", 1],
    ["Fear of God ESSENTIALS 90s Hoodie", "Washed Iron Grey hoodie with a vintage-style graphic.", 170, "https://www.revolve.com/fear-of-god-essentials-90s-hoodie-in-washed-iron-grey/dp/FALF-MK123/?d=Mens"],
    ["Kith Tilden Polo", "Black cotton-knit polo with a Kith Crest embroidered at the chest.", 165, "https://kith.com/products/khm033366-001", 1],
    ["Polo Ralph Lauren Striped Logo Rugby", "Classic-fit striped rugby shirt with heritage Polo branding.", 148, "https://www.ralphlauren.com/men-clothing-rugby-shirts/classic-fit-striped-logo-rugby-shirt/609713.html"],
    ["Carhartt WIP Jace Shirt Jacket", "Unlined 13.5 oz cotton denim shirt jacket in Blue Destroy Wash, with a flap chest pocket.", 198, "https://us.carhartt-wip.com/en-us/products/jace-shirt-jac-blue-destroy-wash-100"],
    ["adidas Dill AOP Polar Fleece Jacket", "Multicolor all-over-print polar fleece jacket.", 140, "https://www.adidas.com/us/dill-aop-polar-fleece-jacket/LI6967.html"],
    ["adidas Arsenal SPZL F.C. Track Top", "Blue Arsenal track top from the adidas Spezial line.", 200, "https://www.adidas.com/us/arsenal-spzl-f.c.-track-top/KV4427.html"],
    ["Carhartt WIP Hooded Sweatshirt Jacket", "Loose-fit zip hoodie in heavyweight 450 g/m² cotton-blend fleece, stone-washed Dark Navy, with graphic patches.", 198, "https://us.carhartt-wip.com/en-us/products/hooded-wip-sweat-jacket-dark-navy-stone-washed-283"],
    ["adidas Animal Print Essentials Bomber", "Purple bomber jacket with an animal print.", 150, "https://www.adidas.com/us/animal-print-essentials-bomber-jacket/LJ4586.html"],
  ]),
  ...drop("fashion", ["women", "tops"], apparelSizes, [
    ["Free People Fitted Velvet Military Jacket", "Fitted velvet jacket with military-inspired details.", 198, "https://www.freepeople.com/shop/fitted-velvet-military-jacket2/?color=020", 1],
    ["I.AM.GIA Vrai Jacket", "Statement jacket in plum.", 155, "https://www.revolve.com/iamgia-vrai-jacket-in-plum/dp/IAMR-WO35/?d=Womens", 1],
    ["Aritzia Claudette UnReal Leather Jacket", "Collarless jacket in Aritzia's UnReal faux leather.", 58.99, "https://www.aritzia.com/us/en/product/claudette-jacket/128029009.html", 1],
    ["adidas Originals Zebra Faux Fur Jacket", "Black faux fur jacket with a bold zebra pattern.", 150, "https://www.adidas.com/us/zebra-faux-fur-jacket/LI8348.html"],
    ["Abercrombie Slim Zip Faux Suede Jacket", "Short, slim faux suede jacket with a zip front, fold-down collar and side pockets.", 130, "https://www.abercrombie.com/shop/us/p/slim-zip-vegan-suede-jacket-63260837?seq=03"],
    ["Free People Blair Faux Suede Sierra Jacket", "Retro faux suede jacket in Chocolate Torte.", 168, "https://www.revolve.com/free-people-x-we-the-free-blair-faux-suede-sierra-jacket-in-chocolate-torte/dp/FREE-WO970/?d=Womens"],
    ["SKIMS Teddy Boxy Zip-Up Jacket", "Boxy zip-up in soft Fog teddy fabric with a mock neck and adjustable bungee hem.", 168, "https://skims.com/products/teddy-boxy-zip-up-jacket-fog"],
    ["Lauren Ralph Lauren Cable-Knit Cardigan", "Cable-knit cotton-blend cardigan in Lauren Navy.", 165, "https://www.ralphlauren.com/women-clothing-sweaters/cable-knit-cotton-blend-cardigan/0081142564.html"],
    ["Bardot Petro Cropped Faux Fur Jacket", "Cropped black faux fur jacket.", 169, "https://www.revolve.com/bardot-petro-cropped-faux-fur-jacket-in-black/dp/BARD-WO168/?d=Womens"],
    ["Abercrombie Wool-Blend Barn Jacket", "Relaxed wool-blend barn jacket with a corduroy collar and front pockets.", 180, "https://www.abercrombie.com/shop/us/p/wool-blend-barn-jacket-63616565?seq=01"],
  ]),
  ...drop("fashion", ["men", "bottoms"], apparelSizes, [
    ["Carhartt WIP Single Knee Pant", "Relaxed straight-fit work pant in 13.5 oz black stone-washed denim. Pairs with the Stüssy 8 Ball Hoodie.", 165, "https://us.carhartt-wip.com/en-us/products/single-knee-pant-black-stone-washed-142"],
    ["ESSENTIALS Textured Nylon Drawstring Pant", "Relaxed textured-nylon pant in Vintage Black with a drawstring waist and side pockets. Pairs with the adidas Chinese New Year Jacket.", 185, "https://kith.com/collections/mens-apparel/products/ess130sp268671f-103"],
    ["Fear of God ESSENTIALS Classic Fleece Sweatpant", "Classic fleece sweatpant in Washed Iron Grey with a drawstring waist and cuffed hems. Pairs with the ESSENTIALS 90s Hoodie.", 150, "https://fearofgod.com/products/essentials-classic-fleece-sweatpant-rw00357-washed-iron-grey"],
    ["Carhartt WIP Landon Pant", "Loose tapered pant in Hamilton Brown cotton corduroy. Pairs with the Kith Tilden Polo.", 165, "https://us.carhartt-wip.com/en-us/products/landon-pant-wip-h-brown-rinsed-1335"],
    ["Polo Ralph Lauren Relaxed Fit Pleated Chino", "Relaxed-fit pleated chino in Cafe Tan. Pairs with the Striped Logo Rugby.", 148, "https://www.ralphlauren.com/men-clothing-pants/relaxed-fit-pleated-chino/0040960148.html"],
    ["Carhartt WIP Brandon Pant", "Loose straight-fit pant in rigid blue 13.5 oz cotton denim. Pairs with the Jace Shirt Jacket.", 118, "https://us.carhartt-wip.com/en-us/products/brandon-pant-blue-rigid-60"],
    ["Carhartt WIP OG Cargo Pant", "Relaxed cargo pant in black stone-washed cotton ripstop with double-layer knees. Pairs with the Dill AOP Polar Fleece Jacket.", 138, "https://us.carhartt-wip.com/en-us/products/og-cargo-pant-black-stone-washed-45"],
    ["adidas Arsenal SPZL F.C. Track Pant", "Blue Arsenal track pant that matches the Spezial track top.", 150, "https://www.adidas.com/us/arsenal-spzl-f.c.-track-pant/KV4428.html", 1],
    ["Carhartt WIP Chase Sweat Pant", "Cuffed sweat pant in Grey Heather with gold detailing. Pairs with the Hooded Sweatshirt Jacket.", 115, "https://us.carhartt-wip.com/en-us/products/chase-sweat-pant-grey-heather-gold-44"],
    ["adidas x Song for the Mute ADI008 Track Pants", "Black track pants with white side stripes from the adidas x Song for the Mute collaboration. Pairs with the Animal Print Essentials Bomber.", 130, "https://www.adidas.com/us/song-for-the-mute-adi008-track-pants/LD1953.html"],
  ]),
  ...drop("fashion", ["women", "bottoms"], apparelSizes, [
    ["Free People Midnight Mirage Maxi Slip Skirt", "Lace maxi slip skirt in Silver Mist Combo, cut from a sheer fabric. Pairs with the Fitted Velvet Military Jacket.", 128, "https://www.freepeople.com/shop/midnight-mirage-maxi-slip-skirt/?color=001&type=REGULAR", 1],
    ["I.AM.GIA Mazzie Pant", "Black faux leather pant with floral embroidery. Pairs with the Vrai Jacket.", 120, "https://www.revolve.com/iamgia-mazzie-pant-in-black/dp/IAMR-WP78/?d=Womens", 1],
    ["Aritzia Effortless Pant", "Black wide-leg trouser in Aritzia's Eversential fabric. Pairs with the Claudette UnReal Leather Jacket.", 148, "https://www.aritzia.com/us/en/product/the-effortless-pant%E2%84%A2/104141038.html", 1],
    ["adidas Adilenium Season 6 Baggy Denim Pants", "Black baggy denim pants. Pairs with the Zebra Faux Fur Jacket.", 100, "https://www.adidas.com/us/adilenium-season-6-baggy-denim-pants/LH1953.html"],
    ["Abercrombie No Fade High Rise Wide Leg Trouser Jean", "High-rise wide-leg jean in a no-fade black wash with trouser pockets. Pairs with the Slim Zip Faux Suede Jacket.", 75, "https://www.abercrombie.com/shop/us/p/high-rise-wide-leg-jean-63328437?seq=42"],
    ["Kith Women Crosley Cupro Pant", "Black cupro-jersey pant with a flat waistband and seam pockets. Pairs with the Blair Faux Suede Sierra Jacket.", 175, "https://kith.com/products/khwa060081-001"],
    ["SKIMS Sweater Knit Cable Straight Leg Pant", "Straight-leg cable-knit pant in Fog with a ribbed drawcord waist. Pairs with the Teddy Boxy Zip-Up Jacket.", 118, "https://skims.com/products/sweater-knit-cable-straight-leg-pant-fog"],
    ["Lauren Ralph Lauren Pleated Jersey Wide-Leg Pant", "Black pleated jersey wide-leg pant. Pairs with the Cable-Knit Cardigan.", 198, "https://www.ralphlauren.com/women-clothing-pants/pleated-stretch-jersey-wide-leg-pant/0079519351.html"],
    ["Bardot Azzura Satin Skirt", "Ivory satin skirt. Pairs with the Petro Cropped Faux Fur Jacket.", 119, "https://www.revolve.com/bardot-azzura-satin-skirt-in-ivory/dp/BARD-WQ87/?d=Womens"],
    ["Abercrombie Sloane Wool-Blend Wide Leg Pant", "Ultra-high-rise tailored wide-leg pant in heather grey wool blend. Pairs with the Wool-Blend Barn Jacket.", 110, "https://www.abercrombie.com/shop/us/p/a-and-f-sloane-wool-blend-tailored-wide-leg-pant-63504017?seq=02"],
  ]),
  ...drop("sneakers", ["men"], sneakerSizes, [
    ["Air Jordan 4 Retro \"Tour Yellow\"", "Men's AJ4 in white leather with a speckled Tour Yellow midsole.", 220, "https://www.nike.com/t/air-jordan-4-retro-tour-yellow-mens-shoes-XcyMqswH", 1],
    ["New Balance 9060", "Unisex chunky lifestyle sneaker in Black with Castlerock and Rain Cloud.", 159.99, "https://www.newbalance.com/pd/9060/U9060BLK-D-125.html", 1],
    ["HOKA Clifton 11", "Men's cushioned daily running shoe.", 155, "https://stores.hoka.com/product/2477727/hoka-mens-clifton-11?store=16058", 1],
    ["On Cloud 6 (Men)", "On's signature all-day shoe, upgraded. Men's fit in Ash / Cinder.", 160, "https://www.on.com/en-us/products/cloud-6-m-3mf1007", 1],
    ["Nike Air Force 1 '07", "Men's leather court classic in black with a white Swoosh.", 115, "https://www.nike.com/t/air-force-1-07-mens-shoes-XVPIszaq/DJ2739-100"],
    ["Timberland Premium 6-Inch Waterproof Boot", "The original 6-inch boot in Wheat nubuck, waterproof and insulated.", 220, "https://www.timberland.com/en-us/p/men/footwear-10039/mens-timberland-premium-6-inch-waterproof-boot-TB110073001"],
    ["UGG Tasman II (Men)", "Men's black suede slipper clog.", 130, "https://www.footlocker.com/product/~/74671BLK.html"],
    ["Nike Dunk Low Retro", "Men's low-top Dunk in Soft Blue and Midnight Navy with a gum sole.", 120, "https://www.nike.com/t/dunk-low-retro-mens-shoes-5FQWGR/IV6349-401"],
  ]),
  ...drop("sneakers", ["men", "women"], sneakerSizes, [
    ["ASICS GEL-KAYANO 14", "Unisex retro runner in Carrier Grey / Black.", 165, "https://www.asics.com/us/en-us/gel-kayano-14/p/ANA_1203A537-026.html"],
    ["adidas Samba OG", "Unisex retro trainer in white leather with black stripes and a gum sole.", 100, "https://www.adidas.com/us/samba-og-shoes/B75806.html"],
  ]),
  ...drop("sneakers", ["women"], sneakerSizes, [
    ["New Balance 530", "Unisex retro runner in Turtledove with Angora and Mushroom.", 109.99, "https://www.newbalance.com/pd/530/MR530-32265-PMG-NA.html", 1],
    ["HOKA Bondi 9", "Women's max-cushion everyday running shoe.", 175, "https://stores.hoka.com/product/2137132/hoka-womens-bondi-9?store=381992", 1],
    ["On Cloud 6 (Women)", "On's signature all-day shoe, upgraded. Women's fit in Ether / Tyrian.", 160, "https://www.on.com/en-us/products/cloud-6-3wf1006/", 1],
    ["adidas Gazelle Indoor", "Black retro lifestyle sneaker.", 120, "https://www.adidas.com/us/gazelle-indoor-shoes/JI2060.html"],
    ["Nike Dunk Low", "Women's low-top Dunk in White / Rose Whisper.", 120, "https://www.nike.com/t/dunk-low-womens-shoes-ktc1HMbt/DD1503-118"],
    ["Nike Air Force 1 '07 \"WNBA All-Star Weekend\"", "Women's AF1 in chrome silver with a Fuchsia Glow Swoosh and Lagoon Pulse laces.", 125, "https://www.nike.com/w?q=IV5686-001"],
  ]),
  ...drop("watches", ["men"], undefined, [
    ["Fossil Carraway 30mm", "Rectangular 30mm three-hand watch on a brown croco-embossed leather strap.", 195, "https://www.fossil.com/en-us/products/carraway-30mm-three-hand-brown-croco-leather-watch/FS6011.html", 1],
    ["Casio G-SHOCK GA2100-1A1", "Monochrome black analog-digital G-SHOCK with a carbon fiber-reinforced resin case.", 110, "https://www.casio.com/us/watches/gshock/product.GA-2100-1A1/", 1],
    ["Casio EDIFICE EFB730D", "Motorsport-inspired steel chronograph with a 3-6-9 subdial layout, in green or blue.", 165, "https://www.casio.com/us/watches/edifice/product.EFB-730D-3AV/", 1],
    ["Swatch What If... See Thru Black?", "Square watch with a transparent case and a black dial.", 110, "https://www.swatch.com/en-us/what-if-see-thru-black-so38k700/SO38K700.html", 1],
    ["Timex Waterbury Classic Moon Phase", "40mm steel bracelet watch with a blue dial and quartz moon-phase display.", 199, "https://timex.com/products/waterbury-classic-moon-phase-40mm-stainless-steel-bracelet-watch-tw2w75700"],
    ["Fossil Neutra Chronograph", "44mm chronograph with a black dial and gold-tone steel bracelet.", 195, "https://www.fossil.com/en-us/products/neutra-44mm-chronograph-gold-tone-stainless-steel-watch/FS6093.html"],
    ["Swatch Pacific Sea Nettle", "Scuba-inspired watch in playful translucent colour.", 165, "https://www.swatch.com/en-us/pacific-sea-nettle-sscu09o100/SSCU09O100.html"],
    ["Timex T80", "34mm retro digital watch on a steel bracelet.", 109, "https://timex.com/products/timex-t80-34mm-stainless-steel-bracelet-watch-tw2r79300"],
    ["Casio G-SHOCK DW5610SU-3", "Square digital G-SHOCK in olive green with a two-layer bezel.", 110, "https://www.casio.com/us/watches/gshock/product.DW-5610SU-3/"],
    ["Swatch Neon To The Max", "Colourful oversized statement watch.", 175, "https://www.swatch.com/en-us/swatch-neon-to-the-max-sb06j100/SB06J100.html"],
    ["Fossil Minimalist", "44mm three-hand watch with a cream dial on brown leather.", 120, "https://www.fossil.com/en-us/products/minimalist-44mm-three-hand-brown-leather-watch/FS5439.html"],
    ["Fossil Neutra Chronograph Leather", "44mm chronograph on a brown leather strap.", 180, "https://www.fossil.com/en-us/products/neutra-44mm-chronograph-brown-leather-watch/FS6162.html"],
    ["Swatch C-Black", "All-black 47mm Bioceramic watch with a visible movement.", 155, "https://www.swatch.com/en-us/c-black-sb03b100/SB03B100.html"],
    ["Peanuts x Timex Expedition Beagle Scout", "Snoopy Beagle Scout watch with INDIGLO backlight and a fabric fast-wrap strap.", 105, "https://timex.com/products/peanuts-x-timex-expedition-beagle-scout-fast-wrap-strap-watch-tw4b29100"],
    ["Swatch Olive Rush", "Olive chronograph with understated sport styling.", 145, "https://www.swatch.com/en-us/olive-rush-susb421/SUSB421.html"],
    ["Bob's Burgers x Fossil Belcher Family", "Limited-edition watch featuring the Belcher family from Bob's Burgers.", 195, "https://www.fossil.com/en-us/products/bobs-burgers-x-fossil-limited-edition-belcher-family-watch/LE1260.html"],
    ["Swatch It's Time!", "White and blue chronograph with a visible calendar wheel.", 145, "https://www.swatch.com/en-us/it-s-time-susm409/SUSM409.html"],
    ["Casio G-SHOCK GA100-1A1", "Black oversized analog-digital G-SHOCK.", 120, "https://www.casio.com/us/watches/gshock/product.GA-100-1A1/"],
    ["Swatch Checkpoint Black", "Black sport chronograph with a silicone strap. Swiss made.", 175, "https://www.swatch.com/en-us/checkpoint-black-sb02b400/SB02B400.html"],
  ]),
  ...drop("watches", ["women"], undefined, [
    ["Fossil Raquel Mini 18mm", "Petite rectangular three-hand watch in gold-tone stainless steel.", 195, "https://www.fossil.com/en-us/products/raquel-mini-18mm-three-hand-gold-tone-stainless-steel-watch/ES5467.html", 1],
    ["Fossil Harlow 27mm", "27mm three-hand watch in two-tone stainless steel with vintage geometric styling.", 195, "https://www.fossil.com/en-us/products/harlow-27mm-three-hand-two-tone-stainless-steel-watch/ES5362.html", 1],
    ["Timex Cavatina 19mm", "Petite 19mm gold-tone oval watch on a two-tone bracelet.", 159, "https://timex.com/products/cavatina-19mm-stainless-steel-bracelet-watch-tw2y26800", 1],
    ["Fossil Carlie Mini 28mm", "28mm round gold-tone watch on a chain-link bracelet.", 160, "https://www.fossil.com/en-us/products/carlie-mini-28mm-three-hand-gold-tone-stainless-steel-watch/ES5329.html", 1],
    ["Swatch What If... See Thru Mint?", "Square watch with a transparent case and a turquoise dial.", 110, "https://www.swatch.com/en-us/what-if-see-thru-mint-so38k702/SO38K702.html"],
    ["Fossil Raquel 23mm Date", "23mm rectangular gold-tone stainless steel watch with a date window.", 195, "https://www.fossil.com/en-us/products/raquel-23mm-three-hand-date-gold-tone-stainless-steel-watch/ES5220.html"],
    ["Timex Addison 23mm", "Petite 23mm square gold-tone watch with a beveled bezel.", 159, "https://timex.com/products/addison-23mm-stainless-steel-bracelet-watch-tw2y23700"],
    ["Fossil Scarlette Mini 20mm", "Petite 20mm three-hand watch in two-tone stainless steel.", 180, "https://www.fossil.com/en-us/products/scarlette-mini-20mm-three-hand-two-tone-stainless-steel-watch/ES5473.html"],
    ["Casio G-SHOCK GMAP2100-7A", "White analog-digital G-SHOCK sized for smaller wrists.", 110, "https://www.casio.com/us/watches/gshock/product.GMA-P2100-7A/"],
  ]),
  // Action figures (PopDrops_Action_Figures_Products.md, verified 14 Dec 2026): collector lines, $70–$100 retail.
  ...drop("figures", [], undefined, [
    ["Medicom MAFEX No.185 Spider-Man Classic Costume", "The comic-book Spider-Man from Medicom's premium MAFEX line, in his classic red-and-blue costume, built to hold deep crouches and web-slinging poses.", 99.99, "http://bigbadtoystore.com/product/variationdetails/210202", 1],
    ["Bandai S.H.Figuarts Satoru Gojo", "Jujutsu Kaisen's strongest sorcerer from Bandai's S.H.Figuarts line, reissued after the first run sold through.", 74.99, "https://www.bigbadtoystore.com/product/jujutsu-kaisen-shfiguarts-satoru-gojo-action-figure-reissue-190294", 1],
    ["Medicom MAFEX No.321 Superman Hush Renewal", "Jim Lee's Superman from Batman: Hush, back in Medicom's MAFEX line as a renewal edition with a flowing cape.", 89.99, "https://www.bigbadtoystore.com/product/batman-hush-mafex-no321-superman-renewal-ver-action-figure-201244?variation=396875"],
    ["Storm Collectibles Street Fighter 6 Ryu", "Ryu as he appears in Street Fighter 6, with four head sculpts, a Hadouken effect and a soft-goods cloak.", 89.99, "https://www.bigbadtoystore.com/product/street-fighter-6-ryu-1_12-scale-action-figure-135635?variation=266710"],
    ["McFarlane DC Multiverse Superman vs. Mongul 2-Pack", "The black-suit Superman from The Return of Superman faces Mongul as an oversized megafig, two figures in one box.", 79.99, "https://www.bigbadtoystore.com/product/return-superman-dc-multiverse-superman-vs-mongul-action-figure-two-pack-183539?variation=361032"],
    ["Medicom MAFEX No.118 Carnage Comic Ver.", "Marvel's symbiote killer in his comic look, with tendril effects and an unmasked Cletus Kasady head.", 99.99, "https://www.bigbadtoystore.com/product/marvel-mafex-no118-carnage-comic-ver-action-figure-52260?variation=107537", 1],
    ["Bandai S.H.Figuarts Sukuna", "Ryomen Sukuna, the King of Curses from Jujutsu Kaisen, reissued in Bandai's S.H.Figuarts line. Pairs with Satoru Gojo.", 74.99, "https://www.entertainmentearth.com/product/jujutsu-kaisen-sukuna-shfiguarts-action-figure-reissue/blfbas84196", 1],
    ["NECA Beetlejuice Beetlejuice Matador Beetlejuice & Sandworm", "Matador Beetlejuice and a Sandworm over 12 inches long, from the Beetlejuice sequel. A centrepiece for any shelf.", 84.99, "https://store.necaonline.com/collections/con-releases/products/beetlejuice-beetlejuice-ultimate-matador-beetlejuice-and-sandworm-7-inch-scale-action-figure-2-pack"],
    ["McFarlane DC Multiverse Batman Who Laughs & The Merciless 2-Pack", "Two evil Dark Knights from Dark Nights: Metal in one Collector Edition box.", 79.99, "https://www.bigbadtoystore.com/product/dark-nights-metal-dc-multiverse-collector-edition-batman-who-laughs-merciless-action-figure-two-pack-177463?variation=348342"],
    ["Bandai S.H.Figuarts Inosuke Hashibira", "Demon Slayer's boar-masked swordsman in Bandai's S.H.Figuarts line, with his twin jagged blades.", 89.99, "https://www.entertainmentearth.com/product/demon-slayer-inosuke-shfiguarts-figure/blfbas72129", 1],
    ["Super7 ULTIMATES! Godzilla Millennium", "Godzilla from Godzilla Against Mechagodzilla, 8 inches tall in Super7's ULTIMATES! line, with a heat-ray head and swap-out hands.", 95, "https://www.entertainmentearth.com/product/godzilla-ultimates-millennium-8inch-scale-action-figure/sup82824"],
    ["Hasbro Star Wars The Black Series Imperial Remnant AT-RT Driver & AT-RT", "An Imperial Remnant driver and AT-RT walker from The Mandalorian and Grogu, in 6-inch Black Series scale.", 79.99, "https://www.hasbropulse.com/product/star-wars-the-black-series-imperial-remnant-atrt-driver-atrt/G33365L00"],
    ["NECA Terrifier 2 Art the Clown & Little Pale Girl 2-Pack", "Art the Clown and the Little Pale Girl from Terrifier 2, an Ultimate two-pack with 22 accessories.", 72.99, "https://www.bigbadtoystore.com/product/terrifier-2-ultimate-art-clown-little-pale-girl-action-figure-two-pack-186115", 1],
    ["Mezco One:12 Collective Bishop", "The X-Men's Bishop in Mezco's One:12 Collective line, with tailored soft goods, an energy cannon, a blaster, a scimitar and effects.", 90, "https://www.mezcotoyz.com/one-12-collective-bishop"],
    ["Bandai S.H.Figuarts Sanji Romance Dawn", "One Piece's Straw Hat cook in his East Blue suit, from Bandai's S.H.Figuarts Romance Dawn line.", 74.99, "https://www.entertainmentearth.com/product/one-piece-sanji-romance-dawn-shfiguarts-action-figure-reissue/blfbas68744"],
    ["Storm Collectibles Mortal Kombat Reptile", "Mortal Kombat's Reptile at 1/12 scale, with acid-spit and forceball effects. This exclusive edition adds invisible hands.", 99.99, "https://www.bigbadtoystore.com/product/mortal-kombat-vs-series-reptile-1_12-scale-bbts-exclusive-action-figure-109274?variation=210650"],
    ["Bandai S.H.MonsterArts Suko & Mothra", "Suko and Mothra from Godzilla x Kong: The New Empire in Bandai's S.H.MonsterArts line, with a bonus Kong head.", 89.99, "https://www.bigbadtoystore.com/product/godzilla-x-kong-new-empire-shmonsterarts-suko-mothra-144037?variation=285177"],
    ["NECA TMNT Worms of Madness Shredder 2-Pack", "Shredder and a Space Worm Shredder clone drawn from Kevin Eastman's Mirage comics art.", 79.99, "https://www.bigbadtoystore.com/product/teenage-mutant-ninja-turtles-worms-madness-shredder-mirage-comics-action-figure-two-pack-156969"],
    ["Bandai S.H.Figuarts Majin Buu Good", "The good Majin Buu from Dragon Ball Z, a big, instantly recognisable S.H.Figuarts figure.", 79.99, "https://www.bigbadtoystore.com/product/dragon-ball-z-shfiguarts-majin-buu-good-action-figure-147702?variation=293430"],
    ["Mezco One:12 Collective Alien Xenomorph Concept Edition", "H.R. Giger's concept Xenomorph with a seamless body, eggs, a Facehugger and a Chestburster. A limited edition Mezco says will not be made again.", 100, "https://www.mezcotoyz.com/one-12-collective-alien-xenomorph-concept-edition"],
  ]),
  // Glasses (PopDrops_Glasses_Products.md, verified 14 Dec 2026): sunglasses and one pair of readers, $75–$100 retail.
  ...drop("glasses", [], undefined, [
    ["Shady Rays Classic Timber Deep Timber", "Shady Rays' best-selling wayfarer in a matte woodgrain Deep Timber frame, with warm grey Colorush polarized lenses.", 98, "https://shadyrays.com/products/classic-deep-timber-polarized?variant=41772936724527", 1],
    ["QUAY High Key Extra Large Polarized", "QUAY's best-selling oversized wire-frame aviator in black, with fade polarized lenses.", 95, "https://www.quay.com/products/high-key?variant=40180031651926", 1],
    ["Blenders Millenia DX Orchid Cloud", "A frameless wraparound shield in milky orchid, with polarized lavender-champagne mirror lenses.", 79, "https://www.blenderseyewear.com/collections/womens-best-sellers/products/millenia-dx-orchid-cloud", 1],
    ["Le Specs Outta Love", "Le Specs' slimline '90s oval in tortoiseshell with green mono lenses.", 75, "https://lespecs.com/products/outta-love-tort-green-mono-lsp1802498", 1],
    ["QUAY Nightfall Medium", "QUAY's best-selling rimless one-piece shield in black with smoke lenses.", 80, "https://www.quay.com/products/nightfall?variant=31864484495446", 1],
    ["Blenders Romeo Blackjacket", "A gloss black square frame with polarized smoke lenses, from Blenders' men's best sellers.", 79, "https://www.blenderseyewear.com/products/romeo-blackjacket", 1],
    ["Ray-Ban 54mm Polarized Wayfarer", "The classic Ray-Ban Wayfarer shape at 54mm, with polarized lenses.", 89.97, "https://www.nordstromrack.com/s/ray-ban-54mm-polarized-wayfarer-sunglasses/6057773"],
    ["Oakley Holbrook Matte Grenache", "Oakley's best-selling Holbrook square frame in Matte Grenache, with Plutonite lenses that block 100% of UV.", 99.97, "https://www.nordstromrack.com/s/oakley-holbrook-57mm-square-sunglasses/9092267"],
    ["Le Specs Dream Boat", "An oversized flat-top aviator in cocoa with light brown mono lenses.", 90, "https://lespecs.com/products/dream-boat-cocoa"],
    ["Blenders Metal Millenia Prime 21 Gold", "A matte gold metal shield with tortoise temple tips and polarized gold mirror lenses, from the Blenders x Coach Prime line.", 89, "https://www.blenderseyewear.com/products/metal-millenia-prime-21-gold"],
    ["Shady Rays Aviator Elite Black Stealth", "A matte black metal aviator with flex-fit arms and grey Pro polarized lenses.", 78, "https://shadyrays.com/products/aviator-black-stealth-polarized"],
    ["Shady Rays X Series Black Glacier", "A matte black sport wrap with ice-blue mirror Pro polarized lenses.", 78, "https://shadyrays.com/collections/x-series/products/x-series-blackglacier-polarized?variant=41137449762863"],
    ["Sunski Tango", "A modern square frame in black with slate Helio polarized lenses, for narrower faces.", 78, "https://sunski.com/products/tango"],
    ["Sunski Tera", "A round alpine frame in tortoise with removable magnetic side shields and forest-green Helio polarized lenses.", 98, "https://sunski.com/products/tera"],
    ["Sunski Paladino", "A bold double-brow oversized aviator in black with indigo Helio polarized lenses.", 78, "https://sunski.com/products/paladino"],
    ["Sunski Treeline", "Sunski's award-winning alpine frame in black, with removable sun shields and slate Helio polarized lenses.", 98, "https://sunski.com/products/treeline"],
    ["Sunski Minette", "An oversized vintage frame in tortoise with slate Helio polarized lenses.", 78, "https://sunski.com/products/minette"],
    ["Le Specs Poseidon Deux Polarized", "A minimal '90s metal oval in gold with brown mono polarized lenses.", 99, "https://lespecs.com/products/poseidon-deux-gold-brown-mono-polarized"],
    ["Le Specs Pilferer", "A shrunken noughties rectangle in cocoa with brown mono lenses.", 75, "https://lespecs.com/products/pilferer-cocoa"],
    ["eyebobs In Cahoots Readers", "Angular square readers in layered Italian acetate, milky black over grey and amber.", 98, "https://www.eyebobs.com/products/3410-in-cahoots"],
  ]),
];

/** Every product in the store: real products whose photos and copy are in productExtras. There is no demo catalog. */
export const shopProducts: Product[] = realProducts.flatMap((product) => productExtras[product.slug] ? [{ ...product, ...productExtras[product.slug] }] : []);
export const products = shopProducts;
export const shopCategories = categories.filter(({ slug }) => shopProducts.some((product) => product.category === slug));
/** Each aisle's card art: one real product cut out (public/art/cat-*.webp, manifest C11–C18), with its pixel size. */
export const aisleArt: Record<Category, { src: string; width: number; height: number }> = {
  fashion: { src: "/art/cat-fashion.webp", width: 755, height: 874 },
  sneakers: { src: "/art/cat-footwear.webp", width: 920, height: 368 },
  watches: { src: "/art/cat-watches.webp", width: 499, height: 1149 },
  figures: { src: "/art/cat-figures.webp", width: 916, height: 1084 },
  glasses: { src: "/art/cat-glasses.webp", width: 920, height: 424 },
};

/** Whole-number percent off the compare-at price, or 0. */
export const discountPercent = (product: Product, festive = false) => {
  const price = salePrice(product, festive), { compareAt } = product;
  return compareAt && compareAt > price ? Math.round((compareAt - price) * 100 / compareAt) : 0;
};
/** Cents saved against the brand's retail price. */
export const savings = (product: Product, festive = false) => Math.max(0, (product.compareAt ?? product.price) - salePrice(product, festive));

// The brand a product name starts with; collaborations file under the house that makes the piece.
const brandPrefixes: [prefix: string, brand: string][] = [
  ["Air Jordan", "Jordan"], ["Bob's Burgers x Fossil", "Fossil"], ["Peanuts x Timex", "Timex"], ["ESSENTIALS", "Fear of God ESSENTIALS"],
  ["Fear of God", "Fear of God ESSENTIALS"], ["Abercrombie", "Abercrombie & Fitch"], ["On ", "On"],
  ...["adidas", "ASICS", "Aritzia", "Bardot", "Carhartt WIP", "Casio", "Fossil", "Free People", "HOKA", "I.AM.GIA", "Kith", "Lauren Ralph Lauren",
    "New Balance", "Nike", "Polo Ralph Lauren", "SKIMS", "Stüssy", "Swatch", "Timberland", "Timex", "UGG",
    "Bandai", "Hasbro", "NECA", "Storm Collectibles", "Super7",
    "Blenders", "eyebobs", "Le Specs", "Oakley", "QUAY", "Ray-Ban", "Shady Rays", "Sunski"].map((brand): [string, string] => [brand, brand]),
  ["Medicom", "Medicom Toy"], ["McFarlane", "McFarlane Toys"], ["Mezco", "Mezco Toyz"],
];
export const brandOf = (product: Product) => brandPrefixes.find(([prefix]) => product.name.startsWith(prefix))?.[1] ?? product.name.split(" ")[0];
export const brandSlug = (brand: string) => slugify(brand.replace(/&/g, "and"));
/** Brands in the store with how many products each has, largest first. */
const byBrand = new Map<string, Product[]>();
for (const product of shopProducts) byBrand.set(brandOf(product), [...(byBrand.get(brandOf(product)) ?? []), product]);
export const brands = [...byBrand].map(([name, items]) => ({ name, slug: brandSlug(name), count: items.length, categories: [...new Set(items.map(({ category }) => category))] }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

/** Outfit pairs from the Dec 2026 upper and bottom wear sheets: [top, bottom], matched by their list number. */
const pairSlugs: [top: string, bottom: string][] = [
  ["stussy-8-ball-hoodie", "carhartt-wip-single-knee-pant"],
  ["adidas-chinese-new-year-jacket", "essentials-textured-nylon-drawstring-pant"],
  ["fear-of-god-essentials-90s-hoodie", "fear-of-god-essentials-classic-fleece-sweatpant"],
  ["kith-tilden-polo", "carhartt-wip-landon-pant"],
  ["polo-ralph-lauren-striped-logo-rugby", "polo-ralph-lauren-relaxed-fit-pleated-chino"],
  ["carhartt-wip-jace-shirt-jacket", "carhartt-wip-brandon-pant"],
  ["adidas-dill-aop-polar-fleece-jacket", "carhartt-wip-og-cargo-pant"],
  ["adidas-arsenal-spzl-f-c-track-top", "adidas-arsenal-spzl-f-c-track-pant"],
  ["carhartt-wip-hooded-sweatshirt-jacket", "carhartt-wip-chase-sweat-pant"],
  ["adidas-animal-print-essentials-bomber", "adidas-x-song-for-the-mute-adi008-track-pants"],
  ["free-people-fitted-velvet-military-jacket", "free-people-midnight-mirage-maxi-slip-skirt"],
  ["i-am-gia-vrai-jacket", "i-am-gia-mazzie-pant"],
  ["adidas-originals-zebra-faux-fur-jacket", "adidas-adilenium-season-6-baggy-denim-pants"],
  ["abercrombie-slim-zip-faux-suede-jacket", "abercrombie-no-fade-high-rise-wide-leg-trouser-jean"],
  ["free-people-blair-faux-suede-sierra-jacket", "kith-women-crosley-cupro-pant"],
  ["skims-teddy-boxy-zip-up-jacket", "skims-sweater-knit-cable-straight-leg-pant"],
  ["lauren-ralph-lauren-cable-knit-cardigan", "lauren-ralph-lauren-pleated-jersey-wide-leg-pant"],
  ["bardot-petro-cropped-faux-fur-jacket", "bardot-azzura-satin-skirt"],
  ["abercrombie-wool-blend-barn-jacket", "abercrombie-sloane-wool-blend-wide-leg-pant"],
];
const bySlug = new Map(shopProducts.map((product) => [product.slug, product]));
export const findProduct = (slug: string) => bySlug.get(slug);
export const outfitPairs = pairSlugs.flatMap(([top, bottom]) => {
  const pair = [bySlug.get(top), bySlug.get(bottom)];
  return pair[0] && pair[1] ? [{ top: pair[0], bottom: pair[1], gender: pair[0].tags.includes("women") ? "women" as const : "men" as const }] : [];
});
export const pairFor = (slug: string) => outfitPairs.find(({ top, bottom }) => top.slug === slug || bottom.slug === slug);

export function productImage(slug: string) {
  const product = bySlug.get(slug);
  return product?.colourways?.[0]?.image ?? product?.images?.[0] ?? product?.photo?.src ?? `/products/${slug}/4x5/1.webp`;
}

export function productPhotos(product: Product) {
  return product.colourways?.map(({ image }) => image) ?? product.images ?? [productImage(product.slug)];
}

export function productHref(slug: string, colour?: string, size?: string) {
  const query = new URLSearchParams();
  if (colour) query.set("colour", colour);
  if (size) query.set("size", size);
  return `/products/${slug}${query.size ? `?${query}` : ""}`;
}
export const categoryLabel = (slug: Category) => categories.find((category) => category.slug === slug)?.label ?? slug;

type MoodEdit = { slug: string; title: string; description: string; picks?: readonly string[] };

/** The home "Shop by mood" rail: three hand-picked edits and one price rule, each also a collection page. */
export const moodEdits: readonly MoodEdit[] = [
  { slug: "winter-layers", title: "Winter Layers", description: "Fleece, faux fur and cable knit, with boots that handle the cold.",
    picks: ["stussy-8-ball-hoodie", "skims-teddy-boxy-zip-up-jacket", "carhartt-wip-hooded-sweatshirt-jacket", "abercrombie-wool-blend-barn-jacket",
      "lauren-ralph-lauren-cable-knit-cardigan", "timberland-premium-6-inch-waterproof-boot", "ugg-tasman-ii-men", "sunski-treeline"] },
  { slug: "off-duty-weekend", title: "Off-Duty Weekend", description: "Easy polos, cargos and Sambas, with shades and a G-SHOCK for the weekend.",
    picks: ["adidas-samba-og", "kith-tilden-polo", "carhartt-wip-og-cargo-pant", "new-balance-9060",
      "polo-ralph-lauren-relaxed-fit-pleated-chino", "casio-g-shock-ga2100-1a1", "le-specs-outta-love", "sunski-tango"] },
  { slug: "gifts-under-75", title: "Gifts under $75", description: "Figures, shades and small finds that wrap well, all under $75." },
  { slug: "statement-pieces", title: "Statement Pieces", description: "The loud ones: Tour Yellow Jordans, zebra faux fur and neon on the wrist.",
    picks: ["air-jordan-4-retro-tour-yellow", "adidas-originals-zebra-faux-fur-jacket", "swatch-neon-to-the-max", "blenders-millenia-dx-orchid-cloud",
      "free-people-fitted-velvet-military-jacket", "neca-beetlejuice-beetlejuice-matador-beetlejuice-sandworm", "adidas-dill-aop-polar-fleece-jacket", "quay-nightfall-medium"] },
];

/** Round-robin through the aisles in store order, so the first few of a mixed list show different kinds of product. */
/** Products taken in turns across the aisles, so a short row shows the whole store. */
export function byAisleTurns(items: Product[]) {
  const lanes = categories.map(({ slug }) => items.filter((product) => product.category === slug));
  return Array.from({ length: Math.max(0, ...lanes.map((lane) => lane.length)) }, (_, i) => lanes.flatMap((lane) => lane[i] ?? []))
    .flat();
}

export function collectionProducts(collection: string, catalog = shopProducts, festive = festivalOn()) {
  const mood = moodEdits.find(({ slug }) => slug === collection);
  if (mood) {
    return mood.picks ? mood.picks.flatMap((slug) => catalog.filter((product) => product.slug === slug))
      : byAisleTurns(catalog.filter((product) => salePrice(product, festive) < 7500));
  }
  switch (collection) {
    case "trending": case "new": case "men": case "women":
      return catalog.filter((product) => product.tags.includes(collection));
    case festival.slug: return festival.picks.flatMap((slug) => catalog.filter((product) => product.slug === slug));
    case "deals": return [...catalog].sort((a, b) => savings(b, festive) - savings(a, festive));
    case "under": return catalog.filter((product) => salePrice(product, festive) < 10000);
    default: return catalog.filter((product) => product.category === collection);
  }
}

export const collectionTitles: Record<string, string> = {
  trending: "Trending right now.",
  new: "New arrivals.",
  deals: "Biggest savings.",
  under: "Under $100.",
  [festival.slug]: festival.title,
  ...Object.fromEntries(moodEdits.map(({ slug, title }) => [slug, `${title}.`])),
  men: "Men",
  women: "Women",
  ...Object.fromEntries(categories.map(({ slug, label }) => [slug, label])),
};

export const productSorts = {
  "": "Recommended",
  new: "New arrivals",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  savings: "Biggest saving",
} as const;

export function sortProducts(items: Product[], sort?: string, festive = festivalOn()) {
  const price = (product: Product) => salePrice(product, festive);
  switch (sort) {
    case "new": return [...items].sort((a, b) => Number(b.tags.includes("new")) - Number(a.tags.includes("new")));
    case "price-asc": return [...items].sort((a, b) => price(a) - price(b));
    case "price-desc": return [...items].sort((a, b) => price(b) - price(a));
    // Every price is 30% under retail, so rank by the amount saved, not the percentage.
    case "savings": return [...items].sort((a, b) => savings(b, festive) - savings(a, festive));
    default: return items;
  }
}

const interestTags = ["men", "women", "tops", "bottoms"];

/**
 * Suggestions for an empty bag. Each catalog product scores against what the shopper viewed (newest counts most)
 * and saved: same brand 3, same aisle 2, each shared men/women/tops/bottoms tag 1. Viewed and saved products are
 * left out, since the shopper already knows them. With no history, trending products come first.
 */
export function pickForYou(seen: string[], saved: string[], limit = 4) {
  const signals = new Map<Product, number>();
  const find = (slug: string) => shopProducts.find((product) => product.slug === slug);
  seen.map(find).filter((product) => product !== undefined).forEach((product, index, all) => signals.set(product, all.length - index));
  const savedWeight = Math.max(1, ...signals.values());
  saved.map(find).forEach((product) => { if (product) signals.set(product, Math.max(signals.get(product) ?? 0, savedWeight)); });
  const score = (product: Product) => [...signals].reduce((sum, [signal, weight]) => sum + weight * (
    (brandOf(product) === brandOf(signal) ? 3 : 0) + (product.category === signal.category ? 2 : 0)
    + interestTags.filter((tag) => product.tags.includes(tag) && signal.tags.includes(tag)).length), 0);
  const items = shopProducts
    .filter((product) => !signals.has(product))
    .map((product) => ({ product, rank: signals.size ? score(product) : Number(product.tags.includes("trending")) }))
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map(({ product }) => product);
  return { items, personal: signals.size > 0 };
}
