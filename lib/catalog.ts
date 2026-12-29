import { festival, festivalOn, salePrice } from "./festival.ts";

/** The store's aisles. `aisle` is the number on the aisle sign. */
export const categories = [
  { slug: "fashion", aisle: "01", label: "Fashion", detail: "Jackets, hoodies and dresses, men and women", description: "Jackets, parkas, knits and dresses from Canada Goose, Chanel, Burberry, Balenciaga, Zimmermann, SKIMS, Fashion Nova and more." },
  { slug: "sneakers", aisle: "02", label: "Footwear", detail: "Sneakers, boots, heels and sandals", description: "Sneakers, runners, boots, heels and slippers from Nike, Jordan, adidas, New Balance, Steve Madden, UGG and more." },
  { slug: "watches", aisle: "03", label: "Watches", detail: "Fossil, Casio, Swatch, Timex", description: "Fossil, Casio, Swatch and Timex watches for men and women." },
  { slug: "figures", aisle: "04", label: "Action Figures", detail: "MAFEX, S.H.Figuarts, NECA, McFarlane", description: "Collector action figures from Medicom, Bandai, NECA, McFarlane, Mezco, Storm Collectibles, Super7 and Hasbro." },
  { slug: "glasses", aisle: "05", label: "Glasses", detail: "Ray-Ban, Oakley, QUAY, Sunski, Le Specs", description: "Sunglasses and readers from Ray-Ban, Oakley, QUAY, Sunski, Le Specs, Blenders, Shady Rays and eyebobs." },
  { slug: "bags", aisle: "06", label: "Bags", detail: "Hermès, Goyard, Dior, Gucci, Prada", description: "Shoulder bags, clutches and totes from Hermès, Goyard, Dior, Bottega Veneta, Gucci, Prada and more." },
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
const gs = (brand: string, ...rest: Spec[]): Spec[] => [["Brand", brand], ...rest];

/**
 * Fashion (Cettire_Fashion_Products.md, collected 19 Dec 2026): [slug, photo count, spec rows, sizes in stock at that check].
 * Sizes use each brand's own system, so a size row names it when it isn't plain XS to XXL.
 */
const fashionExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["zimmermann-crochet-long-sleeve-midi-dress", 4, gs("Zimmermann", ["Style", "1579DRS2710"], ["Colour", "Cream"], ["Sizing", "Zimmermann 0–4"]), ["1", "2"]],
  ["zimmermann-echo-floral-maxi-dress", 3, gs("Zimmermann", ["Style", "0375DRS272"], ["Colour", "Blue Jacobean"], ["Sizing", "Zimmermann 00–4"]), ["00", "0", "1", "2", "3"]],
  ["zimmermann-wrap-ruffled-midi-dress", 2, gs("Zimmermann", ["Style", "8066DC27R0"], ["Colour", "Pink"], ["Fabric", "Silk"], ["Sizing", "Zimmermann 0–4"]), ["0", "1", "2", "3"]],
  ["jacquemus-denim-collared-button-up-jacket", 5, gs("Jacquemus", ["Style", "JAW00027AD00038"], ["Colour", "Light blue"], ["Sizing", "French"]), ["FR 34", "FR 36", "FR 38", "FR 40", "FR 42"]],
  ["jacquemus-paloma-pleated-midi-skirt", 2, gs("Jacquemus", ["Style", "26HSKW00691BW00369990"], ["Colour", "Black"], ["Fabric", "Velvet"], ["Sizing", "French"]), ["FR 34", "FR 36", "FR 38", "FR 40"]],
  ["self-portrait-guipure-lace-maxi-dress", 5, gs("Self-Portrait", ["Style", "PF26-107M"], ["Colour", "Burgundy"], ["Fabric", "Guipure lace"], ["Sizing", "UK"]), ["UK 12", "UK 14"]],
  ["self-portrait-feather-trim-halterneck-mini-dress", 4, gs("Self-Portrait", ["Style", "AW26-002S-Y"], ["Colour", "Yellow"], ["Fabric", "Taffeta, feather trim"], ["Sizing", "UK"]), ["UK 10", "UK 12"]],
  ["acne-studios-layered-hem-knitted-sweater", 4, gs("Acne Studios", ["Style", "A60707-AAX"], ["Colour", "Dark green, burgundy layer"]), ["XS", "S", "M", "L"]],
  ["max-mara-studio-mstassenzi-single-breasted-blazer", 3, gs("Max Mara Studio", ["Style", "2626046021600"], ["Colour", "Black"], ["Fabric", "Virgin wool"], ["Sizing", "Italian"]), ["IT 36", "IT 38", "IT 40", "IT 42", "IT 44", "IT 46", "IT 48", "IT 50"]],
  ["valentino-floral-embroidered-tassel-detailed-blouse", 2, gs("Valentino", ["Style", "8B3AEBB69W2"], ["Colour", "Green"], ["Sizing", "Italian"]), ["IT 44"]],
  ["balenciaga-logo-embroidered-medium-fit-hoodie", 4, gs("Balenciaga", ["Style", "851238TTVJ2"], ["Colour", "Cream"], ["Fit", "Medium"]), ["XS", "S", "M"]],
  ["stone-island-logo-embroidered-short-sleeved-polo-shirt", 3, gs("Stone Island", ["Style", "L2S152200002S0039"], ["Colour", "Black"]), ["S", "L", "XL"]],
  ["off-white-logo-detailed-drawstring-hoodie", 3, gs("Off-White", ["Style", "44OWOS26K074"], ["Colour", "Black"]), ["XS", "S", "M", "L", "XL", "XXL"]],
  ["palm-angels-logo-printed-hoodie", 3, gs("Palm Angels", ["Style", "PAMBB003FL007"], ["Colour", "Off-white"]), ["S", "M", "L", "XL"]],
  ["moncler-grenoble-fellberg-hooded-down-jacket", 4, gs("Moncler Grenoble", ["Style", "L20971A00027597S5"], ["Colour", "Beige brown"], ["Fill", "Down"], ["Sizing", "Moncler 1–6"]), ["1", "2", "3", "4", "5", "6"]],
  ["burberry-check-trim-zipped-track-jacket", 4, gs("Burberry", ["Style", "8110563"], ["Colour", "Black"]), ["S"]],
  ["polo-ralph-lauren-beaton-quilted-jacket", 5, gs("Polo Ralph Lauren", ["Style", "710847071002"], ["Colour", "Black"]), ["S", "M", "L", "XL"]],
  ["amiri-western-track-jacket", 3, gs("Amiri", ["Style", "AM426JA073"], ["Colour", "Black"]), ["S", "M", "L", "XL", "XXL"]],
  ["kenzo-tiger-back-zip-hoodie", 5, gs("Kenzo", ["Style", "FG65HO2764MX"], ["Colour", "Light grey"], ["Fabric", "Herringbone cotton"]), ["S", "M", "L", "XL"]],
  ["giorgio-armani-textured-mandarin-collar-jacket", 1, gs("Giorgio Armani", ["Style", "GM004024TE10045"], ["Colour", "Navy"], ["Sizing", "Italian"]), ["IT 48", "IT 50", "IT 52"]],
] as [string, number, Spec[], string[]][]).map(([slug, count, details, variants]) => [slug, { images: gallery(slug, count), details, variants }]));

/**
 * Bags (same file): [slug, photo count, spec rows]. Photo 1 is the bag cut out of its studio shot onto white (rembg), so every card
 * reads the same. Pack photos of a different model or from replica sellers are left out.
 */
const bagExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["gucci-gg-marmont-medium-shoulder-bag", 2, gs("Gucci", ["Style", "837267AAE38"], ["Colour", "Pink"], ["Size", "26 × 15 × 7cm"], ["Strap", "56cm"])],
  ["gucci-1955-horsebit-gg-supreme-shoulder-bag", 2, gs("Gucci", ["Style", "602204 92TCG 8563"], ["Colour", "Beige and brown GG Supreme"], ["Size", "25 × 18 × 8cm"], ["Strap", "25–45cm, adjustable"])],
  ["prada-aimee-medium-shoulder-bag", 3, gs("Prada", ["Style", "1BC229"], ["Colour", "Brown"], ["Size", "31.5 × 18.5 × 10.5cm"])],
  ["prada-arque-small-shoulder-bag", 3, gs("Prada", ["Style", "1BC274"], ["Colour", "White"], ["Size", "25 × 20.5 × 7.5cm"])],
  ["miu-miu-wander-matelasse-shoulder-bag", 2, gs("Miu Miu", ["Style", "5BC125"], ["Colour", "White"], ["Quilting", "Matelassé"])],
  ["miu-miu-ivy-logo-tote-bag", 2, gs("Miu Miu", ["Style", "5BA352"], ["Colour", "Brown"], ["Size", "21.5 × 24cm"])],
  ["burberry-medium-checked-tote-bag", 2, gs("Burberry", ["Style", "8105768"], ["Colour", "Lichen"], ["Size", "39 × 32 × 19cm"], ["Handle drop", "21cm"])],
  ["burberry-checked-small-pocket-bag", 3, gs("Burberry", ["Style", "8128432"], ["Colour", "Check and brown"], ["Size", "32 × 39 × 12cm"], ["Strap", "32–48cm, adjustable"])],
  ["coach-tabby-quilted-chained-shoulder-bag", 1, gs("Coach", ["Style", "CAF55"], ["Colour", "Black"], ["Size", "26 × 17 × 9cm"])],
  ["coach-brooklyn-26-shoulder-bag", 2, gs("Coach", ["Style", "CFT34"], ["Colour", "Black"])],
] as [string, number, Spec[]][]).map(([slug, count, details]) => [slug, { images: gallery(slug, count), details }]));

/**
 * Kardashian Kloset (Kardashian_CanadaGoose_Products.md, checked 21 Dec 2026): pre-owned pieces from the Kris Jenner collection, one of each,
 * so the only size is the one on the piece. [slug, photo count, spec rows, size]. Photos of Kris wearing them are left out.
 */
const kloset = (brand: string, ...rest: Spec[]) => gs(brand, ...rest, ["Provenance", "Pre-owned, Kris Jenner collection, Kardashian Kloset"], ["Stock", "One piece"]);
const klosetExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["christopher-king-ladys-alligator-bag-26", 6, kloset("Christopher King", ["Colour", "Purple"], ["Material", "Patent alligator leather, nappa lining"], ["Size", "10.125 × 4 × 7.75 in"], ["Handle drop", "3 in"])],
  ["goyard-alpin-mm-backpack", 3, kloset("Goyard", ["Colour", "Black, white, tan and eggplant print"], ["Material", "Coated canvas, leather trim"], ["Size", "12.375 × 6 × 14 in"], ["Handle drop", "2.5 in"])],
  ["hermes-cityslide-cross-pm-belt-bag", 8, kloset("Hermès", ["Colour", "Vert de Gris"], ["Material", "Taurillon Cristobal leather"], ["Size", "12 × 2.5 × 7.5 in"], ["Belt", "19.5–35.5 in"], ["Condition", "Very good, minor scratches on leather and metal"])],
  ["valentino-garavani-crystal-embroidered-pink-clutch", 5, kloset("Valentino Garavani", ["Colour", "Hot pink"], ["Material", "Leather, crystal embroidery"], ["Size", "7.625 × 2 × 4 in"], ["Handle drop", "4 in"], ["Condition", "New"])],
  ["christian-dior-d-journey-large-hobo-bag", 4, kloset("Christian Dior", ["Colour", "Black"], ["Material", "Crushed leather"], ["Size", "18 × 8.5 × 9 in"], ["Handle drop", "15 in"], ["Condition", "New with tags"])],
  ["valentino-garavani-lace-crystal-black-clutch", 5, kloset("Valentino Garavani", ["Colour", "Black"], ["Material", "Silk-wrapped leather, lace, crystals"], ["Size", "7.375 × 1.625 × 4 in"], ["Strap drop", "15.25 in"], ["Condition", "Very good"])],
  ["bottega-veneta-intrecciato-jodie-bag", 4, kloset("Bottega Veneta", ["Colour", "Beige"], ["Material", "Intrecciato woven leather"], ["Size", "21 × 5.5 × 9.5 in"], ["Handle drop", "4.25 in"], ["Condition", "Excellent, with authenticity card"])],
  ["balenciaga-hourglass-medium-shoulder-bag", 3, kloset("Balenciaga", ["Colour", "Black"], ["Material", "Crushed leather"], ["Size", "12.25 × 3.825 × 7.25 in"], ["Strap drop", "9.25 in"], ["Condition", "Very good"])],
  ["gucci-ophidia-large-suede-clutch", 4, kloset("Gucci", ["Colour", "Red, navy and red stripe"], ["Material", "Suede, patent leather trim"], ["Size", "12.75 × 3.825 × 7.75 in"], ["Chain drop", "17 in"], ["Condition", "New with tags"])],
  ["balenciaga-hourglass-small-shoulder-bag", 3, kloset("Balenciaga", ["Colour", "Black"], ["Material", "Crushed leather"], ["Size", "10 × 2.625 × 5.375 in"], ["Strap drop", "7.75 in"], ["Condition", "Very good, with dust bag"])],
  ["dennis-basso-chinchilla-fur-coat", 5, kloset("Dennis Basso", ["Colour", "Black, grey, cream and white"], ["Material", "Chinchilla fur"], ["Fit", "No size tag, fits like M"], ["Condition", "Excellent"]), "M"],
  ["alaia-vintage-leopard-knit-dress-and-coat-set", 6, kloset("Alaïa", ["Season", "Fall/Winter 1991–92"], ["Colour", "Tan, brown and black leopard"], ["Set", "Knit mini dress and coat"]), "One size"],
  ["alexandre-vauthier-crystal-pinstripe-3-piece-suit", 8, kloset("Alexandre Vauthier", ["Colour", "Black, crystal pinstripe"], ["Set", "Jacket, silk chiffon blouse, trousers"]), "US 8–10"],
  ["chanel-red-tweed-jumpsuit", 7, kloset("Chanel", ["Colour", "Red and white check"], ["Material", "Tweed"]), "US 6–8"],
  ["the-row-oversized-cashmere-wrap-coat", 4, kloset("The Row", ["Colour", "Mustard"], ["Material", "Brushed cashmere"], ["Fit", "Marked US 6, fits one size"], ["Condition", "Excellent"]), "One size"],
  ["la-roxx-shearling-fringe-mermaid-gown", 4, kloset("La Roxx", ["Colour", "Black metallic"], ["Hem", "Fringed shearling"]), "S/M"],
  ["zuhair-murad-embroidered-mesh-gown", 5, kloset("Zuhair Murad", ["Colour", "Raspberry red"], ["Material", "Mesh, beading and sequins"]), "US 10"],
  ["prada-embellished-chiffon-midi-dress", 5, kloset("Prada", ["Colour", "Burgundy"], ["Material", "Silk chiffon, beads and crystals"], ["Includes", "Detachable slip dress"]), "S/M"],
] as [string, number, Spec[], string?][]).map(([slug, count, details, size]) => [slug, { images: gallery(slug, count), details, variants: size ? [size] : undefined }]));

/**
 * Canada Goose (same file): [slug, photo count, style, colour, sizes in stock in that colour on 21 Dec 2026]. Photo 1 is the brand's
 * product cutout on white, then the model shots. Only the first colour on each page was photographed, so it is the only one sold.
 */
const gooseSizes = ["2XS", "XS", "S", "M", "L", "XL", "2XL", "3XL"];
const gooseExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["canada-goose-chilliwack-fleece-bomber-white-disc-women", 7, "7102WW", "Greige 9099", "XS S M L"],
  ["canada-goose-chilliwack-puffer", 8, "2088WT", "Black 9061", "S M L XL 2XL 3XL"],
  ["canada-goose-chilliwack-fleece-bomber-black-disc-women", 7, "7102WB", "Terra 9842", "XS M"],
  ["canada-goose-chilliwack-bomber-women", 8, "2050W", "Black 9061", "S M XL"],
  ["canada-goose-chilliwack-fleece-bomber-tonal-disc", 7, "7102WT1", "Lucent Rose 9856", "2XS XS S M L"],
  ["canada-goose-chilliwack-wool-bomber", 7, "4808W", "Tan 9007", "L XL"],
  ["canada-goose-chilliwack-fleece-bomber", 7, "7102W", "Black 9061", "XS S M L"],
  ["canada-goose-chilliwack-bomber-men", 8, "2050M", "Black 9061", "XS S M XL 2XL 3XL"],
  ["canada-goose-chilliwack-fleece-bomber-black-disc-men", 7, "7220MB", "Terra 9842", "XS S M L XL 2XL"],
  ["canada-goose-chilliwack-fleece-bomber-white-disc-men", 7, "7220MW", "Silverbirch Heather 9309", "S M L"],
  ["canada-goose-chilliwack-aviator-bomber", 8, "2087MT", "Black 9061", "XS S M L XL"],
  ["canada-goose-chilliwack-bomber-pine-green", 7, "2050MCD", "Pine Green 9010", "XS S"],
  ["canada-goose-wyndham-parka-black-disc", 8, "2048MB", "Black 9061", "XS S M L XL 2XL 3XL"],
  ["canada-goose-wyndham-parka", 8, "2048M", "Black 9061", "S M L 2XL 3XL"],
  ["canada-goose-macmillan-parka-black-disc", 8, "2080MB", "Black 9061", "S M L XL 3XL"],
  ["canada-goose-langford-parka-black-disc", 8, "2052MB", "Black 9061", "XS S M L XL"],
  ["canada-goose-langford-parka", 8, "2052M", "Black 9061", "XS S M L XL 2XL 3XL"],
  ["canada-goose-macmillan-parka", 8, "2080M", "Black 9061", "S M L XL 2XL"],
  ["canada-goose-lodge-hoodie-black-disc", 9, "5078MB", "Black 9061", "XS S M L XL"],
  ["canada-goose-garson-vest-black-disc", 7, "2081MB", "Black 9061", "XS S M L XL"],
  ["canada-goose-hybridge-base", 7, "2749M", "Black 9061", "XS S M L XL 2XL"],
  ["canada-goose-lodge-hoodie", 8, "5078M", "Black 9061", "XS S M L XL 2XL 3XL"],
] as [string, number, string, string, string][]).map(([slug, count, style, colour, sizes]) => [slug, {
  images: gallery(slug, count), details: gs("Canada Goose", ["Style", style], ["Colour", colour]),
  variants: gooseSizes.filter((size) => sizes.split(" ").includes(size)),
}]));

/**
 * Footwear and party dresses (Footwear_HotDresses_Products.md, checked 29 Dec 2026): [slug, photo count, spec rows, sizes in stock at that check].
 * The pack's Timberland 6-Inch Premium is the boot already sold as timberland-premium-6-inch-waterproof-boot (TB110061713), so only its sizes were taken.
 */
const us = (sizes: string) => sizes.split(" ").map((size) => `US ${size}`);
const footwearExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["nike-air-force-1-07-low", 8, gs("Nike", ["Style", "CW2288-111"], ["Colour", "White"], ["Sizing", "Men's US"]), "7.5 8 8.5 9 9.5 10 10.5 11 11.5 12 13 14 15"],
  ["air-jordan-8-retro-knicks", 8, gs("Jordan", ["Style", "IX8479-010"], ["Colour", "Black, blue and orange"], ["Sizing", "Men's US"]), "8 8.5 9 9.5 10 10.5 11 11.5 12 13 14 15"],
  ["nike-air-max-95-big-bubble-og", 6, gs("Nike", ["Style", "HM4740-300"], ["Colour", "Black, grey and green"], ["Sizing", "Men's US"]), "8 8.5 9 9.5 10 10.5 11 12 13"],
  ["new-balance-880r", 6, gs("New Balance", ["Style", "U880R2W9"], ["Colour", "Olive green and black"], ["Sizing", "Men's US"]), "7.5 8 8.5 9 9.5 10 10.5 11 11.5 12 13 14"],
  ["ugg-tasman-signature-slippers", 5, gs("UGG", ["Style", "1191090-CHE"], ["Colour", "Chestnut"], ["Sizing", "Men's US"]), "7 8 9 10 11 12"],
  ["air-jordan-1-mid-se", 6, gs("Jordan", ["Style", "JA4141-010"], ["Colour", "Black, grey and red"], ["Sizing", "Men's US"]), "8 8.5 9 9.5 10 10.5 11 12 13"],
  ["nike-air-more-uptempo-96-pip", 8, gs("Nike", ["Style", "IX8627-010"], ["Colour", "Black and off-white"], ["Sizing", "Men's US"]), "7.5 8 8.5 9 9.5 10 10.5 11 11.5 12 13 14 15"],
  ["nike-air-foamposite-one", 8, gs("Nike", ["Style", "IZ1476-001"], ["Colour", "Phantom, volt sole"], ["Sizing", "Men's US"]), "7.5 8 8.5 9 9.5 10 10.5 11 11.5 12 13 14 15"],
  ["nike-air-max-metro", 6, gs("Nike", ["Style", "IW4935-002"], ["Colour", "Black, iridescent purple"], ["Sizing", "Men's US"]), "8 8.5 9 9.5 10 10.5 11 12 13"],
  ["adidas-samba-jane", 6, gs("adidas", ["Style", "KZ8140"], ["Colour", "Red, off-white stripes"], ["Sizing", "Women's US"]), "7 7.5 8 8.5 9 9.5 10"],
  ["air-jordan-4-retro-pink-thunder", 6, gs("Jordan", ["Style", "HV0823-001"], ["Colour", "Black and pink"], ["Sizing", "Women's US"]), "7 8 8.5 9 10 10.5 11 11.5 12"],
  ["air-jordan-1-retro-high-og-antique-silver", 8, gs("Jordan", ["Style", "IX6373-005"], ["Colour", "Black, grey and antique silver"], ["Sizing", "Women's US"]), "7 7.5 8 8.5 9 10"],
  ["nike-p-6000", 6, gs("Nike", ["Style", "JA3786-010"], ["Colour", "Black, silver and pink"], ["Sizing", "Women's US"]), "7 7.5 8 8.5 9 10"],
  ["converse-chuck-taylor-all-star-low-ox", 5, gs("Converse", ["Style", "W7652"], ["Colour", "White"], ["Sizing", "Women's US"]), "7 7.5 8 8.5 9 10"],
  ["timberland-stone-street-platform-6-inch-waterproof-boots", 6, gs("Timberland", ["Style", "TB0A2H3CANO"], ["Colour", "Metallic silver, black sole"], ["Sizing", "Women's US"]), "7 8 9 10"],
  ["steve-madden-morals-rhinestone-stiletto-boots", 4, gs("Steve Madden", ["Style", "MORA12S1"], ["Colour", "Silver"], ["Sizing", "Women's US"]), "7.5 8 8.5 9 9.5 10"],
  ["steve-madden-davina-black-patent", 7, gs("Steve Madden", ["Colour", "Black patent"], ["Sizing", "Women's US"]), "5 5.5 6 6.5 7 7.5 8 8.5 9 9.5 10 11 12"],
  ["steve-madden-mavis-black-suede", 6, gs("Steve Madden", ["Colour", "Black suede"], ["Sizing", "Women's US"]), "5 5.5 6 6.5 7 7.5 8 8.5 9 9.5 10 11 12 13 14"],
  ["steve-madden-bigmona-natural-raffia", 6, gs("Steve Madden", ["Colour", "Natural raffia"], ["Sizing", "Women's US"]), "5 5.5 6 6.5 7 7.5 8 8.5 9 9.5 10 11 12 13"],
] as [string, number, Spec[], string][]).map(([slug, count, details, sizes]) => [slug, { images: gallery(slug, count), details, variants: us(sizes) }]));
const partyDressExtras: Record<string, Partial<Product>> = Object.fromEntries(([
  ["fashion-nova-raelynn-mesh-mini-dress", 9, gs("Fashion Nova", ["Colour", "Black"], ["Fabric", "Sheer floral mesh"]), "XXS XS S M L XL 1X 2X 3X"],
  ["fashion-nova-kimora-lace-micro-mini-dress", 4, gs("Fashion Nova", ["Colour", "Mauve"], ["Fabric", "Lace"]), "XXS XS S M L XL"],
  ["fashion-nova-champagne-wishes-lace-micro-mini-dress", 4, gs("Fashion Nova", ["Colour", "Red"], ["Fabric", "Lace"]), "XS S M L XL"],
  ["fashion-nova-liliana-lace-micro-mini-dress", 4, gs("Fashion Nova", ["Colour", "Black"], ["Fabric", "Lace"]), "XS S M L XL"],
  ["fashion-nova-center-of-the-party-ruched-mini-dress", 6, gs("Fashion Nova", ["Colour", "Black"], ["Finish", "Ruched"]), "XS S M L XL 1X 2X 3X"],
  ["fashion-nova-gabbi-cut-out-mini-dress", 6, gs("Fashion Nova", ["Colour", "Black"]), "XS S M L XL 1X 3X"],
  ["fashion-nova-kendra-lace-mini-dress", 5, gs("Fashion Nova", ["Colour", "Black"], ["Fabric", "Lace"]), "XS S M L XL"],
  ["fashion-nova-valentina-micro-mini-dress", 7, gs("Fashion Nova", ["Colour", "Black"]), "XXS XS S M L XL 1X 2X 3X"],
  ["skims-fits-everybody-lace-slip-dress", 5, gs("SKIMS", ["Line", "Fits Everybody"], ["Colour", "Onyx"]), "S M L XL 2X 3X 4X"],
  ["skims-stretch-lace-mini-dress", 7, gs("SKIMS", ["Colour", "Cardinal"], ["Fabric", "Stretch lace"]), "XXS XS S M L 4X"],
] as [string, number, Spec[], string][]).map(([slug, count, details, sizes]) => [slug, { images: gallery(slug, count), details, variants: sizes.split(" ") }]));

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
  ["medicom-mafex-no-118-carnage-comic-ver", 3, "Medicom Toy", "MAFEX No.118", "Marvel Comics", "6.3 in (16 cm)", "Out now"],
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
  ...bagExtras,
  ...klosetExtras,
  ...gooseExtras,
  ...footwearExtras,
  ...partyDressExtras,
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
    variants: us("7.5 8 8.5 9 9.5 10 10.5 11 11.5 12 13 14 15"),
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
  // Fashion and bags (Cettire_Fashion_Products.md, collected 19 Dec 2026): the reference price is the one Cettire showed, in US dollars.
  ...drop("fashion", ["women", "dresses"], undefined, [
    ["Zimmermann Crochet Long Sleeve Midi Dress", "Cream pointelle-knit midi dress with sheer long sleeves, fluted cuffs and a scalloped hem.", 1022.78, "https://www.cettire.com/products/zimmermann-fairlight-pointelle-midi-dress-971470562", 1],
    ["Self-Portrait Guipure Lace Maxi Dress", "Burgundy guipure lace maxi dress with short sleeves, a fitted waist and a fluted hem.", 562.27, "https://www.cettire.com/products/self-portrait-guipure-lace-maxi-dress-971607248/", 1],
    ["Zimmermann Echo Floral Maxi Dress", "Button-front maxi dress in a blue Jacobean floral, with a band collar and full sleeves.", 1000.81, "https://www.cettire.com/products/zimmermann-echo-floral-maxi-dress-971615111/"],
    ["Zimmermann Wrap Ruffled Midi Dress", "Pink silk wrap dress with blouson sleeves and a ruffle down the skirt.", 613.07, "https://www.cettire.com/products/zimmermann-wrap-ruffled-midi-dress-971249635/"],
    ["Self-Portrait Feather-Trim Halterneck Mini Dress", "Pale yellow taffeta mini dress with a halter neck, an open back and a feather hem.", 605.79, "https://www.cettire.com/products/self-portrait-feather-trim-halterneck-mini-dress-968033849/"],
  ]),
  ...drop("fashion", ["women", "jackets"], undefined, [
    ["Jacquemus Denim Collared Button-Up Jacket", "Light blue denim jacket with rounded sleeves, flap chest pockets and a cropped, boxy cut.", 487.96, "https://www.cettire.com/products/jacquemus-denim-jacket-953272697/", 1],
    ["Max Mara Studio Mstassenzi Single-Breasted Blazer", "Two-button black blazer in virgin wool, with notch lapels and flap pockets.", 329.9, "https://www.cettire.com/products/max-mara-studio-mstassenzi-single-breasted-blazer-966518743/"],
  ]),
  ...drop("fashion", ["women", "tops"], undefined, [
    ["Acne Studios Layered Hem Knitted Sweater", "Dark green sweater with a burgundy ruffled layer at the neck, cuffs and hem.", 481.11, "https://www.cettire.com/products/acne-studios-layered-hem-knitted-sweater-969614303/", 1],
    ["Valentino Floral Embroidered Tassel Detailed Blouse", "Green striped peasant blouse with floral embroidery, full sleeves and tasselled ties.", 3110.23, "https://www.cettire.com/products/valentino-floral-embroidered-peasant-top-962927829/"],
  ]),
  ...drop("fashion", ["women", "bottoms"], undefined, [
    // Cettire showed this one only in Australian dollars: A$1,282.00 at 1.5477 to the US dollar (open.er-api.com, 19 Dec 2026).
    ["Jacquemus Paloma Pleated Midi Skirt", "Black velvet skirt with a sculpted hip and pleated panels at the hem.", 828.32, "https://www.cettire.com/au/products/jacquemus-paloma-pleated-midi-skirt-971656860"],
  ]),
  ...drop("fashion", ["men", "jackets"], undefined, [
    ["Moncler Grenoble Fellberg Hooded Down Jacket", "Quilted down ski jacket in beige brown, with a high hood, zip pockets and inner cuffs.", 1282.89, "https://www.cettire.com/products/moncler-grenoble-fellberg-hooded-down-jacket-970601031/", 1],
    ["Polo Ralph Lauren Beaton Quilted Jacket", "Black diamond-quilted field jacket with a corduroy collar and flap pockets.", 503.36, "https://www.cettire.com/products/polo-ralph-lauren-beaton-quilted-jacket-971121565/", 1],
    ["Amiri Western Track Jacket", "Black track jacket with white Western piping and script logo embroidery.", 584.25, "https://www.cettire.com/products/amiri-western-track-jacket-968656236/"],
    ["Burberry Check Trim Zipped Track Jacket", "Black zip track jacket with Burberry check tape down each sleeve.", 957.15, "https://www.cettire.com/products/burberry-check-trim-zipped-track-jacket-952635840/"],
    ["Giorgio Armani Textured Mandarin Collar Jacket", "Navy textured jacket with a Mandarin collar, four buttons and patch pockets.", 1241.68, "https://www.cettire.com/products/giorgio-armani-textured-mandarin-collar-jacket-969504328/"],
  ]),
  ...drop("fashion", ["men", "tops"], undefined, [
    ["Kenzo Tiger Back Zip Hoodie", "Light grey herringbone cotton zip hoodie with a jumping tiger across the back.", 395.95, "https://www.cettire.com/products/kenzo-tiger-back-zip-hoodie-968358794/", 1],
    ["Off-White Logo Detailed Drawstring Hoodie", "Black hoodie with a small chest logo and a lightning-bolt Arrow print on the back.", 329.8, "https://www.cettire.com/products/off-white-logo-detailed-drawstring-hoodie-969465863/"],
    ["Palm Angels Logo Printed Hoodie", "Off-white hoodie with the Palm Angels logo printed across the chest.", 251.61, "https://www.cettire.com/products/palm-angels-logo-print-hoodie-969336140/"],
    ["Balenciaga Logo Embroidered Medium Fit Hoodie", "Cream medium-fit hoodie with the logo embroidered at the chest and across the back.", 619.99, "https://www.cettire.com/products/balenciaga-logo-embroidered-medium-fit-hoodie-963573209/"],
    ["Stone Island Logo Embroidered Short Sleeved Polo Shirt", "Black short-sleeved polo with the Stone Island star and script embroidered at the chest.", 191.75, "https://www.cettire.com/products/stone-island-logo-embroidered-short-sleeved-polo-shirt-969386140/"],
  ]),
  ...drop("bags", ["women"], undefined, [
    ["Gucci 1955 Horsebit GG Supreme Shoulder Bag", "GG Supreme canvas shoulder bag with brown leather trim and the gold-tone Horsebit on the flap.", 2302.13, "https://www.cettire.com/products/gucci-1955-horsebit-gg-supreme-shoulder-bag-93032517/", 1],
    ["Coach Tabby Quilted Chained Shoulder Bag", "Black quilted leather Tabby with a gold-tone C clasp, a chain and a leather strap.", 642.14, "https://www.cettire.com/products/coach-tabby-quilted-chained-shoulder-bag-951358490/", 1],
    ["Prada Aimée Medium Shoulder Bag", "Curved shoulder bag in burnished brown leather, with a slim handle and a key holder.", 2548.51, "https://www.cettire.com/products/prada-aime-medium-shoulder-bag-971591410/", 1],
    ["Miu Miu Wander Matelassé Shoulder Bag", "Half-moon bag in gathered white matelassé leather, with gold-tone lettering.", 2432.05, "https://www.cettire.com/products/miu-miu-wander-matelass-shoulder-bag-971591364/", 1],
    ["Gucci GG Marmont Medium Shoulder Bag", "Pink chevron-quilted leather shoulder bag with the Double G and a chain strap.", 1998.37, "https://www.cettire.com/products/gucci-gg-marmont-medium-shoulder-bag-959585134/"],
    ["Prada Arqué Small Shoulder Bag", "White leather crescent bag with the enamel triangle logo and a buckled strap.", 2253.93, "https://www.cettire.com/products/prada-arqu-small-shoulder-bag-970505874"],
    ["Miu Miu Ivy Logo Tote Bag", "Soft brown leather tote with an embossed logo and shoulder handles.", 1505.02, "https://www.cettire.com/products/miu-miu-ivy-logo-tote-bag-971180508/"],
    ["Burberry Medium Checked Tote Bag", "Structured tote woven in Burberry check, in the Lichen colourway.", 1067.65, "https://www.cettire.com/products/burberry-medium-checked-tote-bag-950255470/"],
    ["Burberry Checked Small Pocket Bag", "Burberry check bag with a brown leather top, cut-out handles and a shoulder strap.", 1165.25, "https://www.cettire.com/products/burberry-checked-small-pocket-bag-967521600/"],
    ["Coach Brooklyn 26 Shoulder Bag", "Minimal black leather shoulder bag with one wide, curved strap.", 238.04, "https://www.cettire.com/products/coach-brooklyn-26-shoulder-bag-966865840/"],
  ]),
  // Kardashian Kloset (Kardashian_CanadaGoose_Products.md, checked 21 Dec 2026): the reference price is Kardashian Kloset's own sale price in US dollars.
  ...drop("bags", ["women"], undefined, [
    ["Christopher King Lady's Alligator Bag 26", "Rare purple patent alligator top-handle bag made for Kris, with gilded logo hardware, metal feet and her K.J. initials inside.", 6745, "https://kardashiankloset.com/products/christopher-king-rare-handbag-size-10-125-x-4-x-7-75-3-drop-handle", 1],
    ["Goyard Alpin MM Backpack", "Rare black Goyardine canvas backpack with a leather flap, a drawstring top and adjustable straps.", 4295, "https://kardashiankloset.com/products/goyard-rare-backpack-size-12-375-x-6-x-14-2-5-drop-handle-1", 1],
    ["Hermès Cityslide Cross PM Belt Bag", "Rare dark olive leather belt bag with palladium hardware, zip pockets and an adjustable belt.", 3995, "https://kardashiankloset.com/products/hermes-rare-handbag-size-12-x-2-5-x-7-5-19-5-35-5-belt", 1],
    ["Valentino Garavani Crystal Embroidered Pink Clutch", "New hot pink leather clutch covered in pink and red crystals, with a top handle and a chain strap.", 3520, "https://kardashiankloset.com/products/valentino-garavani-rare-new-handbag-size-7-625-x-2-x-4-4-drop-handle"],
    ["Christian Dior D-Journey Large Hobo Bag", "New with tags: a large black crushed leather hobo with gold-tone hardware and a belted strap.", 3520, "https://kardashiankloset.com/products/christian-dior-rare-new-with-tags-handbag-size-18-x-8-5-x-9-15-drop-handle"],
    ["Valentino Garavani Lace Crystal Black Clutch", "Black silk-wrapped clutch with embroidered lace, black crystals and a gold-tone chain strap.", 2995, "https://kardashiankloset.com/products/valentino-garavani-rare-handbag-size-7-375-x-1-625-x-4-15-25-drop-handle"],
    ["Bottega Veneta Intrecciato Jodie Bag", "Beige woven leather Jodie with the knotted top handle, in a limited colour.", 2470, "https://kardashiankloset.com/products/bottega-veneta-rare-handbag-size-21-x-5-5-x-9-5-4-25-drop-handle", 1],
    ["Balenciaga Hourglass Medium Shoulder Bag", "Black crushed leather Hourglass with the B clasp and an adjustable shoulder strap.", 1570, "https://kardashiankloset.com/products/balenciaga-handbag-size-12-25-x-3-825-x-7-25-9-25-drop-handle"],
    ["Gucci Ophidia Large Suede Clutch", "New with tags: red suede Ophidia with the navy and red web stripe, the GG and a chain strap.", 1420, "https://kardashiankloset.com/products/gucci-rare-new-with-tags-handbag-size-12-75-x-3-825-x-7-75-17-chain-strap"],
    ["Balenciaga Hourglass Small Shoulder Bag", "Small black crushed leather Hourglass with the B clasp, with its dust bag.", 1420, "https://kardashiankloset.com/products/balenciaga-rare-handbag-size-10-x-2-625-x-5-375-7-75-drop-handle"],
  ]),
  ...drop("fashion", ["women", "jackets"], undefined, [
    ["Dennis Basso Chinchilla Fur Coat", "Extremely rare striped chinchilla fur coat in black, grey, cream and white, with a collar and hook closure.", 39995, "https://kardashiankloset.com/products/dennis-basso-rare-coat-size-m"],
    ["The Row Oversized Cashmere Wrap Coat", "Mustard brushed cashmere wrap coat, very oversized, worn by Kris in The Kardashians season 7.", 9995, "https://kardashiankloset.com/products/the-row-rare-new-with-tags-coat-size-osfm", 1],
  ]),
  ...drop("fashion", ["women", "dresses"], undefined, [
    ["Alaïa Vintage Leopard Knit Dress and Coat Set", "Fall/Winter 1991–92 Alaïa: a leopard jacquard knit mini dress and matching coat, worn by Kris in 2019.", 13495, "https://kardashiankloset.com/products/vintage-alaia-rare-dress-coat-set-size-osfm"],
    ["La Roxx Shearling Fringe Mermaid Gown", "Black metallic bodycon gown with a mock neck, long sleeves and a fringed shearling mermaid hem.", 7495, "https://kardashiankloset.com/products/la-roxx-rare-dress-size-s-m"],
    ["Zuhair Murad Embroidered Mesh Gown", "Raspberry mesh gown with beading and sequins, long sleeves and a train, worn by Kris on Christmas Eve 2016.", 6745, "https://kardashiankloset.com/products/zuhair-murad-rare-dress-size-us-10", 1],
    ["Prada Embellished Chiffon Midi Dress", "Burgundy sheer chiffon midi with beaded and crystal embroidery and a detachable slip dress.", 6495, "https://kardashiankloset.com/products/prada-dress-size-s-m"],
  ]),
  ...drop("fashion", ["women", "suits"], undefined, [
    ["Alexandre Vauthier Crystal Pinstripe 3-Piece Suit", "Black suit with crystal pinstripes: a sharp jacket, a silk chiffon blouse and high-waisted trousers.", 12995, "https://kardashiankloset.com/products/alexandre-vauthier-rare-3-piece-suit-size-us-8-10"],
    ["Chanel Red Tweed Jumpsuit", "Red and white check tweed jumpsuit with braided trim, utility pockets and crystal CC buttons.", 10495, "https://kardashiankloset.com/products/chanel-rare-jumpsuit-size-us-6-8", 1],
  ]),
  // Canada Goose: the reference price is the brand's Canadian store, converted from CAD at 1.441632 to the US dollar (open.er-api.com, 21 Dec 2026).
  ...drop("fashion", ["women", "jackets"], undefined, [
    ["Canada Goose Chilliwack Puffer", "Cropped black puffer with a high, hooded collar and the black disc on the sleeve.", 936.44, "https://www.canadagoose.com/en-ca/products/chilliwack-puffer-2088wt", 1],
    ["Canada Goose Chilliwack Bomber (Women)", "Black hooded down bomber with chest pockets, ribbed trims and the red disc on the sleeve.", 1005.8, "https://www.canadagoose.com/en-ca/products/chilliwack-bomber-2050w", 1],
    ["Canada Goose Chilliwack Wool Bomber", "Tan wool bomber with a high hood, a gathered hem and a cream zip.", 690.19, "https://www.canadagoose.com/en-ca/products/chilliwack-wool-bomber-4808w"],
    ["Canada Goose Chilliwack Fleece Bomber", "Black fleece hooded bomber with ribbed cuffs and hem and the red disc on the sleeve.", 551.46, "https://www.canadagoose.com/en-ca/products/chilliwack-fleece-bomber-7102w"],
    ["Canada Goose Chilliwack Fleece Bomber White Disc (Women)", "Greige fleece hooded bomber with a contrast white zip and a white disc on the sleeve.", 551.46, "https://www.canadagoose.com/en-ca/products/chilliwack-fleece-bomber-white-disc-7102ww"],
    ["Canada Goose Chilliwack Fleece Bomber Black Disc (Women)", "Brown Terra fleece hooded bomber with the black disc on the sleeve.", 551.46, "https://www.canadagoose.com/en-ca/products/chilliwack-fleece-bomber-black-disc-7102wb"],
    ["Canada Goose Chilliwack Fleece Bomber Tonal Disc", "Soft pink fleece hooded bomber with a tonal disc on the sleeve.", 551.46, "https://www.canadagoose.com/en-ca/products/chilliwack-fleece-bomber-tonal-disc-7102wt1"],
  ]),
  ...drop("fashion", ["men", "jackets"], undefined, [
    ["Canada Goose Chilliwack Bomber (Men)", "Black hooded down bomber with chest pockets, ribbed trims and the red disc on the sleeve.", 1005.8, "https://www.canadagoose.com/en-ca/products/chilliwack-bomber-2050m", 1],
    ["Canada Goose Chilliwack Bomber Pine Green", "Pine green hooded down bomber with black ribbed trims and the red disc on the sleeve.", 1005.8, "https://www.canadagoose.com/en-ca/products/chilliwack-bomber-2050mcd"],
    ["Canada Goose Chilliwack Aviator Bomber", "Black bomber with a fleece collar, flap pockets and ribbed cuffs and hem.", 1092.51, "https://www.canadagoose.com/en-ca/products/chilliwack-aviator-bomber-2087mt"],
    ["Canada Goose Chilliwack Fleece Bomber Black Disc (Men)", "Brown Terra fleece hooded bomber with the black disc on the sleeve.", 551.46, "https://www.canadagoose.com/en-ca/products/chilliwack-fleece-bomber-black-disc-7220mb"],
    ["Canada Goose Chilliwack Fleece Bomber White Disc (Men)", "Light grey fleece hooded bomber with a white zip and a white disc on the sleeve.", 551.46, "https://www.canadagoose.com/en-ca/products/chilliwack-fleece-bomber-white-disc-7220mw"],
    ["Canada Goose Wyndham Parka", "Black quilted hooded parka with the red disc on the sleeve.", 1106.38, "https://www.canadagoose.com/en-ca/products/wyndham-parka-2048m", 1],
    ["Canada Goose Wyndham Parka Black Disc", "Black quilted hooded parka with the black disc on the sleeve.", 1106.38, "https://www.canadagoose.com/en-ca/products/wyndham-parka-black-disc-2048mb"],
    ["Canada Goose MacMillan Parka", "Black quilted hooded parka with a clean front and the red disc on the sleeve.", 1005.8, "https://www.canadagoose.com/en-ca/products/macmillan-parka-2080m"],
    ["Canada Goose MacMillan Parka Black Disc", "Black quilted hooded parka with a clean front and the black disc on the sleeve.", 1005.8, "https://www.canadagoose.com/en-ca/products/macmillan-parka-black-disc-2080mb"],
    ["Canada Goose Langford Parka", "Thigh-length black hooded parka with flap pockets and the red disc on the sleeve.", 1175.75, "https://www.canadagoose.com/en-ca/products/langford-parka-2052m", 1],
    ["Canada Goose Langford Parka Black Disc", "Thigh-length black hooded parka with flap pockets and the black disc on the sleeve.", 1175.75, "https://www.canadagoose.com/en-ca/products/langford-parka-black-disc-2052mb"],
    ["Canada Goose Lodge Hoodie", "Light black quilted hooded jacket that packs into its own pouch, with the red disc on the sleeve.", 690.19, "https://www.canadagoose.com/en-ca/products/lodge-hoodie-5078m"],
    ["Canada Goose Lodge Hoodie Black Disc", "Light black quilted hooded jacket with the black disc on the sleeve.", 690.19, "https://www.canadagoose.com/en-ca/products/lodge-hoodie-black-disc-5078mb"],
    ["Canada Goose HyBridge Base", "Black quilted jacket with a stand collar and the red disc on the sleeve.", 690.19, "https://www.canadagoose.com/en-ca/products/hybridge-base-2749m"],
    ["Canada Goose Garson Vest Black Disc", "Black quilted vest with a stand collar and the black disc on the chest.", 450.88, "https://www.canadagoose.com/en-ca/products/garson-vest-black-disc-2081mb"],
  ]),
  // Party dresses (same file): each brand's own US price on 29 Dec 2026, which for Fashion Nova and the Stretch Lace dress was already marked down.
  ...drop("fashion", ["women", "dresses"], undefined, [
    ["SKIMS Fits Everybody Lace Slip Dress", "Soft stretch slip dress in Onyx, with lace trim at the neckline and hem.", 70, "https://www.skims.com/products/fits-everybody-lace-slip-dress-onyx"],
    ["SKIMS Stretch Lace Mini Dress", "Cardinal red stretch lace mini with thin straps, seamed cups and a ruffled hem.", 52, "https://www.skims.com/products/stretch-lace-mini-dress-cardinal"],
    ["Fashion Nova Raelynn Mesh Mini Dress", "Black mesh mini with a floral pattern, a high neck, long sleeves and a cut-out button front. The top half is sheer.", 27.99, "https://fashionnova.com/products/raelynn-mesh-mini-dress-fncolorname-black", 1],
    ["Fashion Nova Kimora Lace Micro Mini Dress", "Mauve lace micro mini with thin straps, a corset-style top and a hook front.", 23.99, "https://fashionnova.com/products/kimora-lace-micro-mini-dress-fncolorname-mauve", 1],
    ["Fashion Nova Champagne Wishes Lace Micro Mini Dress", "Red lace halter micro mini with a seamed top and a fitted skirt.", 29.99, "https://fashionnova.com/products/champagne-wishes-lace-micro-mini-dress-fncolorname-red", 1],
    ["Fashion Nova Liliana Lace Micro Mini Dress", "Black lace micro mini with cap sleeves and a lace-up front.", 34.99, "https://fashionnova.com/products/liliana-lace-micro-mini-dress-fncolorname-black"],
    ["Fashion Nova Center Of The Party Ruched Mini Dress", "Fitted black mini, ruched all over, with a straight neckline and sparkling silver straps.", 20.99, "https://fashionnova.com/products/center-of-the-party-ruched-mini-dress-fncolorname-black"],
    ["Fashion Nova Gabbi Cut Out Mini Dress", "Sleeveless black mini with a cut-out front held by two ring details.", 23.99, "https://fashionnova.com/products/gabbi-cut-out-mini-dress-fncolorname-black"],
    ["Fashion Nova Kendra Lace Mini Dress", "Black lace halter mini with a deep, strappy V neckline and an open back.", 23.99, "https://fashionnova.com/products/kendra-lace-mini-dress-fncolorname-black"],
    ["Fashion Nova Valentina Micro Mini Dress", "Black halter micro mini with a cowl neck, a waist cut-out with a ring and a draped side ruffle.", 20.99, "https://fashionnova.com/products/valentina-micro-mini-dress-fncolorname-black"],
  ]),
  ...drop("sneakers", ["men", "sneakers"], sneakerSizes, [
    ["Air Jordan 4 Retro \"Tour Yellow\"", "Men's AJ4 in white leather with a speckled Tour Yellow midsole.", 220, "https://www.nike.com/t/air-jordan-4-retro-tour-yellow-mens-shoes-XcyMqswH", 1],
    ["New Balance 9060", "Unisex chunky lifestyle sneaker in Black with Castlerock and Rain Cloud.", 159.99, "https://www.newbalance.com/pd/9060/U9060BLK-D-125.html", 1],
    ["HOKA Clifton 11", "Men's cushioned daily running shoe.", 155, "https://stores.hoka.com/product/2477727/hoka-mens-clifton-11?store=16058", 1],
    ["On Cloud 6 (Men)", "On's signature all-day shoe, upgraded. Men's fit in Ash / Cinder.", 160, "https://www.on.com/en-us/products/cloud-6-m-3mf1007", 1],
    ["Nike Air Force 1 '07", "Men's leather court classic in black with a white Swoosh.", 115, "https://www.nike.com/t/air-force-1-07-mens-shoes-XVPIszaq/DJ2739-100"],
    ["Nike Dunk Low Retro", "Men's low-top Dunk in Soft Blue and Midnight Navy with a gum sole.", 120, "https://www.nike.com/t/dunk-low-retro-mens-shoes-5FQWGR/IV6349-401"],
  ]),
  ...drop("sneakers", ["men", "women", "sneakers"], sneakerSizes, [
    ["ASICS GEL-KAYANO 14", "Unisex retro runner in Carrier Grey / Black.", 165, "https://www.asics.com/us/en-us/gel-kayano-14/p/ANA_1203A537-026.html"],
    ["adidas Samba OG", "Unisex retro trainer in white leather with black stripes and a gum sole.", 100, "https://www.adidas.com/us/samba-og-shoes/B75806.html"],
  ]),
  ...drop("sneakers", ["women", "sneakers"], sneakerSizes, [
    ["New Balance 530", "Unisex retro runner in Turtledove with Angora and Mushroom.", 109.99, "https://www.newbalance.com/pd/530/MR530-32265-PMG-NA.html", 1],
    ["HOKA Bondi 9", "Women's max-cushion everyday running shoe.", 175, "https://stores.hoka.com/product/2137132/hoka-womens-bondi-9?store=381992", 1],
    ["On Cloud 6 (Women)", "On's signature all-day shoe, upgraded. Women's fit in Ether / Tyrian.", 160, "https://www.on.com/en-us/products/cloud-6-3wf1006/", 1],
    ["adidas Gazelle Indoor", "Black retro lifestyle sneaker.", 120, "https://www.adidas.com/us/gazelle-indoor-shoes/JI2060.html"],
    ["Nike Dunk Low", "Women's low-top Dunk in White / Rose Whisper.", 120, "https://www.nike.com/t/dunk-low-womens-shoes-ktc1HMbt/DD1503-118"],
    ["Nike Air Force 1 '07 \"WNBA All-Star Weekend\"", "Women's AF1 in chrome silver with a Fuchsia Glow Swoosh and Lagoon Pulse laces.", 125, "https://www.nike.com/w?q=IV5686-001"],
  ]),
  ...drop("sneakers", ["men", "boots"], sneakerSizes, [
    ["Timberland Premium 6-Inch Waterproof Boot", "The original 6-inch boot in Wheat nubuck, waterproof and insulated.", 220, "https://www.timberland.com/en-us/p/men/footwear-10039/mens-timberland-premium-6-inch-waterproof-boot-TB110073001"],
  ]),
  ...drop("sneakers", ["men", "slippers"], sneakerSizes, [
    ["UGG Tasman II (Men)", "Men's black suede slipper clog.", 130, "https://www.footlocker.com/product/~/74671BLK.html"],
  ]),
  // Footwear (Footwear_HotDresses_Products.md, checked 29 Dec 2026): reference prices are DTLR's, or Steve Madden's own store.
  ...drop("sneakers", ["men", "sneakers"], undefined, [
    ["Air Jordan 8 Retro \"Knicks\"", "Black suede Jordan 8 with blue and orange along the midsole, crossover straps and a 23 on the side.", 215, "https://www.dtlr.com/products/jordan-air-jordan-8-retro-knicks-mf-black-ix8479-010"],
    ["Nike Air Max 95 Big Bubble OG", "The Air Max 95 with the larger OG Air bubbles, in black fading to grey with green laces and a volt Swoosh.", 190, "https://www.dtlr.com/products/nike-air-max-95-big-bubble-og-mf-blue-hm4740-300"],
    ["Nike Air Foamposite One", "Moulded Foamposite shell in a stone-print Phantom, with white laces and a clear volt sole.", 240, "https://www.dtlr.com/products/nike-air-foamposite-one-phantom-mf-grey-iz1476-001"],
    ["Nike Air More Uptempo '96 \"Pip\"", "The '96 Uptempo in black with PIP spelled down the side in off-white, and visible Air underfoot.", 180, "https://www.dtlr.com/products/nike-air-more-uptempo-96-pip-mf-black-ix8627-010"],
    ["Air Jordan 1 Mid SE", "Jordan 1 Mid in black patent over grey, with a red Wings logo and a red outsole.", 140, "https://www.dtlr.com/products/jordan-air-jordan-1-mid-se-mf-black-ja4141-010"],
    ["Nike Air Force 1 '07 Low", "The Air Force 1 in all white, from the leather upper to the sole.", 115, "https://www.dtlr.com/products/nike-af1-low-cw2288-111"],
    ["New Balance 880R", "Olive suede and mesh runner on a chunky black sole.", 120, "https://www.dtlr.com/products/new-balance-880r-mf-green-u880r2w9"],
    ["Nike Air Max Metro", "Black runner with iridescent purple panels and a full-length Air unit.", 130, "https://www.dtlr.com/products/nike-air-max-metro-mf-black-iw4935-002"],
  ]),
  ...drop("sneakers", ["men", "slippers"], undefined, [
    ["UGG Tasman Signature Slippers", "Chestnut suede slipper shoe with the Tasman braid, a lace-up front and a plush lining.", 140, "https://www.dtlr.com/products/ugg-tasman-signature-slippers-mf-tan-1191090-che"],
  ]),
  ...drop("sneakers", ["women", "sneakers"], undefined, [
    ["Air Jordan 4 Retro \"Pink Thunder\"", "Black Jordan 4 with a pink midsole, pink eyelets and mesh, and a white Jumpman on the heel.", 220, "https://www.dtlr.com/products/jordan-air-jordan-4-retro-pink-thunder-wf-black-hv0823-001"],
    ["Air Jordan 1 Retro High OG \"Antique Silver\"", "Black and grey Jordan 1 High with a metal Wings badge and a silver charm on the laces.", 185, "https://www.dtlr.com/products/jordan-air-jordan-1-retro-high-og-antique-silver-wf-multi-ix6373-005"],
    ["adidas Samba Jane", "A Mary Jane take on the Samba: heart-stitched red satin, a strap, off-white stripes and a gum sole.", 110, "https://www.dtlr.com/products/adidas-samba-jane-wf-red-kz8140"],
    ["Nike P-6000", "Y2K-style runner in black mesh and metallic silver, with pink lining and Swoosh.", 120, "https://www.dtlr.com/products/nike-p-6000-wf-black-silver-ja3786-010"],
    ["Converse Chuck Taylor All Star Low OX", "The low-top canvas Chuck Taylor in white, with the red and navy sole stripes.", 60, "https://www.dtlr.com/products/converse-chuck-taylor-all-star-low-ox-wf-white-w7652"],
    ["Steve Madden Mavis Black Suede", "Hidden-wedge sneaker in black suede with three straps, a padded collar and a gum sole. From Steve Madden's best sellers.", 159.95, "https://www.stevemadden.com/products/mavis-black-suede", 1],
  ]),
  ...drop("sneakers", ["women", "boots"], undefined, [
    ["Timberland Stone Street Platform 6-Inch Waterproof Boots", "The waterproof 6-inch boot in metallic silver leather on a black platform sole.", 190, "https://www.dtlr.com/products/timberland-stone-street-platform-6-inch-waterproof-boots-wf-silver-tb0a2h3cano"],
    ["Steve Madden Morals Rhinestone Stiletto Boots", "Pointed stiletto ankle boot covered in rhinestones, with tan laces and a fold-over cuff.", 200, "https://www.dtlr.com/products/steve-madden-morals-rhinestone-stilleto-boots-wf-silver-mora12s1-silver"],
  ]),
  ...drop("sneakers", ["women", "heels"], undefined, [
    ["Steve Madden Davina Black Patent", "Open-toe stiletto mule in black patent, from Steve Madden's best sellers.", 129.95, "https://www.stevemadden.com/products/davina-black-patent", 1],
  ]),
  ...drop("sneakers", ["women", "sandals"], undefined, [
    ["Steve Madden Bigmona Natural Raffia", "Woven raffia platform sandal with two straps, a slingback and a gold-tone turn-lock. From Steve Madden's best sellers.", 99.95, "https://www.stevemadden.com/products/bigmona-natural-raffia", 1],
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
const listed: Product[] = realProducts.flatMap((product) => productExtras[product.slug] ? [{ ...product, ...productExtras[product.slug] }] : []);

/**
 * Owner's call (21 Dec 2026): anything that would cost over $1000 is priced from $800 to $999 instead, spread by its retail price on a
 * log scale (the dearest retail gets $999), in whole dollars. These show no retail price, since ours is no longer 30% under it.
 */
const capOver = 100000, capLow = 80000, capHigh = 99900;
const dear = listed.filter((product) => product.price > capOver).map((product) => Math.log(product.compareAt ?? product.price));
const [dearLow, dearHigh] = [Math.min(...dear), Math.max(...dear)];
const capped = (product: Product): Product => {
  if (product.price <= capOver) return product;
  const t = dearHigh > dearLow ? (Math.log(product.compareAt ?? product.price) - dearLow) / (dearHigh - dearLow) : 1;
  return { ...product, price: Math.round((capLow + t * (capHigh - capLow)) / 100) * 100, compareAt: undefined };
};
export const shopProducts: Product[] = listed.map(capped);
export const products = shopProducts;
export const shopCategories = categories.filter(({ slug }) => shopProducts.some((product) => product.category === slug));
/** Each aisle's card art: one real product cut out (public/art/cat-*.webp, manifest C11 on), with its pixel size. */
export const aisleArt: Record<Category, { src: string; width: number; height: number }> = {
  fashion: { src: "/art/cat-fashion.webp", width: 760, height: 920 },
  sneakers: { src: "/art/cat-footwear.webp", width: 920, height: 368 },
  watches: { src: "/art/cat-watches.webp", width: 499, height: 1149 },
  figures: { src: "/art/cat-figures.webp", width: 916, height: 1084 },
  glasses: { src: "/art/cat-glasses.webp", width: 920, height: 424 },
  bags: { src: "/art/cat-bags.webp", width: 844, height: 517 },
};

/** Whole-number percent off the compare-at price, or 0. */
export const discountPercent = (product: Product, festive = false) => {
  const price = salePrice(product, festive), { compareAt } = product;
  return compareAt && compareAt > price ? Math.round((compareAt - price) * 100 / compareAt) : 0;
};
/** The retailer whose listing set the reference price, when it wasn't the brand's own US store. */
export const listedBy = (product: Product) =>
  product.source?.startsWith("https://www.cettire.com/") ? "Cettire"
  : product.source?.startsWith("https://kardashiankloset.com/") ? "Kardashian Kloset"
  : product.source?.startsWith("https://www.dtlr.com/") ? "DTLR"
  : product.source?.startsWith("https://www.canadagoose.com/en-ca/") ? "Canada Goose Canada" : undefined;
/** Cents saved against the brand's retail price. */
export const savings = (product: Product, festive = false) => Math.max(0, (product.compareAt ?? product.price) - salePrice(product, festive));

// The brand a product name starts with; collaborations file under the house that makes the piece.
const brandPrefixes: [prefix: string, brand: string][] = [
  ["Air Jordan", "Jordan"], ["Bob's Burgers x Fossil", "Fossil"], ["Peanuts x Timex", "Timex"], ["On ", "On"],
  ...["adidas", "ASICS", "Casio", "Fossil", "HOKA", "New Balance", "Nike", "Swatch", "Timberland", "Timex", "UGG",
    "Bandai", "Hasbro", "NECA", "Storm Collectibles", "Super7",
    "Blenders", "eyebobs", "Le Specs", "Oakley", "QUAY", "Ray-Ban", "Shady Rays", "Sunski",
    "Acne Studios", "Giorgio Armani", "Max Mara Studio", "Miu Miu", "Moncler Grenoble", "Off-White", "Palm Angels", "Polo Ralph Lauren", "Self-Portrait", "Stone Island",
    "Alexandre Vauthier", "Bottega Veneta", "Canada Goose", "Christian Dior", "Christopher King", "Dennis Basso", "Fashion Nova", "La Roxx", "Steve Madden", "The Row", "Zuhair Murad"].map((brand): [string, string] => [brand, brand]),
  ["Medicom", "Medicom Toy"], ["McFarlane", "McFarlane Toys"], ["Mezco", "Mezco Toyz"],
];
export const brandOf = (product: Product) => brandPrefixes.find(([prefix]) => product.name.startsWith(prefix))?.[1] ?? product.name.split(" ")[0];
export const brandSlug = (brand: string) => slugify(brand.replace(/&/g, "and"));
/** Brands in the store with how many products each has, largest first. */
const byBrand = new Map<string, Product[]>();
for (const product of shopProducts) byBrand.set(brandOf(product), [...(byBrand.get(brandOf(product)) ?? []), product]);
export const brands = [...byBrand].map(([name, items]) => ({ name, slug: brandSlug(name), count: items.length, categories: [...new Set(items.map(({ category }) => category))] }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const bySlug = new Map(shopProducts.map((product) => [product.slug, product]));
export const findProduct = (slug: string) => bySlug.get(slug);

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
  { slug: "winter-layers", title: "Winter Layers", description: "Canada Goose parkas, down and fleece, with knits and boots that handle the cold.",
    picks: ["canada-goose-langford-parka", "moncler-grenoble-fellberg-hooded-down-jacket", "canada-goose-chilliwack-puffer", "timberland-premium-6-inch-waterproof-boot",
      "acne-studios-layered-hem-knitted-sweater", "polo-ralph-lauren-beaton-quilted-jacket", "canada-goose-chilliwack-fleece-bomber-white-disc-women", "ugg-tasman-ii-men"] },
  { slug: "off-duty-weekend", title: "Off-Duty Weekend", description: "Easy polos, denim and Sambas, with shades and a G-SHOCK for the weekend.",
    picks: ["adidas-samba-og", "jacquemus-denim-collared-button-up-jacket", "coach-brooklyn-26-shoulder-bag", "new-balance-9060",
      "stone-island-logo-embroidered-short-sleeved-polo-shirt", "casio-g-shock-ga2100-1a1", "le-specs-outta-love", "palm-angels-logo-printed-hoodie"] },
  { slug: "gifts-under-75", title: "Gifts under $75", description: "Figures, shades, party dresses and small finds, all under $75." },
  { slug: "statement-pieces", title: "Statement Pieces", description: "The loud ones: Tour Yellow Jordans, a feather hem and neon on the wrist.",
    picks: ["air-jordan-4-retro-tour-yellow", "self-portrait-feather-trim-halterneck-mini-dress", "swatch-neon-to-the-max", "gucci-gg-marmont-medium-shoulder-bag",
      "blenders-millenia-dx-orchid-cloud", "amiri-western-track-jacket", "neca-beetlejuice-beetlejuice-matador-beetlejuice-sandworm", "quay-nightfall-medium"] },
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

/** The Type filter of the aisles that have one: the tag each product carries, and its label. */
export const productTypes: Partial<Record<Category, readonly (readonly [tag: string, label: string])[]>> = {
  fashion: [["dresses", "Dresses"], ["jackets", "Jackets"], ["tops", "Tops"], ["bottoms", "Bottoms"], ["suits", "Suits & jumpsuits"]],
  sneakers: [["sneakers", "Sneakers"], ["boots", "Boots"], ["heels", "Heels"], ["sandals", "Sandals"], ["slippers", "Slippers"]],
};
const interestTags = ["men", "women", ...Object.values(productTypes).flat().map(([tag]) => tag)];

/**
 * Suggestions for an empty bag. Each catalog product scores against what the shopper viewed (newest counts most)
 * and saved: same brand 3, same aisle 2, each shared men/women/type tag 1. Viewed and saved products are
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
