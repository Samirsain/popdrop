export const categories = [
  { slug: "gadgets", label: "Gadgets", image: "signal-headphones", detail: "Tech worth a closer look", description: "Discover headphones and everyday tech accessories." },
  { slug: "sneakers", label: "Sneakers", image: "cloud-runner", detail: "Good from the ground up", description: "Browse mesh runners, court classics, and high-tops." },
  { slug: "watches", label: "Watches", image: "grid-watch", detail: "Keep good time", description: "Browse easy-to-wear watches with clean faces and simple displays." },
  { slug: "collectibles", label: "Collectibles", image: "orbit-figure", detail: "A little shelf personality", description: "Find character figures and small pieces for your desk or shelf." },
  { slug: "fashion", label: "Fashion", image: "off-duty-cap", detail: "For days off and on", description: "Shop tees, jackets, jeans, and accessories for everyday wear." },
  { slug: "lifestyle", label: "Lifestyle", image: "day-trip-tumbler", detail: "Everyday upgrades", description: "Shop practical finds for your desk and days on the go." },
] as const;

export type Category = (typeof categories)[number]["slug"];

export type Colourway = { id: string; label: string; image: string };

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
};

// Illustrative catalog. Values are integer US cents.
const apparelSizes = ["XS", "S", "M", "L", "XL"];
const sneakerSizes = ["US 5", "US 6", "US 7", "US 8", "US 9", "US 10", "US 11"];
const atelierSizes = ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45", "EU 46"];
const shoes = (...files: string[]) => files.map((file) => `/shoes/${file}.webp`);
const shoeColours = (shoe: string, ...colours: [id: string, label: string][]): Colourway[] =>
  colours.map(([id, label]) => ({ id, label, image: `/shoes/${shoe}-${id}.webp` }));

export const products: Product[] = [
  { slug: "cloud-runner", name: "Cloud Runner", category: "sneakers", description: "Gray mesh, a sculpted sole, and a hit of lime. An everyday sneaker with enough detail to stand out.", alt: "Gray mesh sneaker with a layered sole and lime detailing", price: 5900, variants: ["US 7", "US 8", "US 9", "US 10", "US 11"], tags: ["trending", "new", "featured"] },
  { slug: "signal-headphones", name: "Signal Headphones", category: "gadgets", description: "A matte charcoal pair of over-ear headphones with padded cups and brushed-metal details.", alt: "Matte charcoal over-ear headphones with padded ear cups", price: 4900, compareAt: 6900, tags: ["trending"] },
  { slug: "grid-watch", name: "Grid Watch", category: "watches", description: "A square face and a soft black strap make this digital watch easy to wear with almost anything.", alt: "Black digital watch with a square face and black strap", price: 3900, tags: ["trending", "new"] },
  { slug: "orbit-figure", name: "Orbit Figure", category: "collectibles", description: "A little off-white astronaut with a black visor for that empty spot on your desk or shelf.", alt: "Off-white astronaut collectible with a black visor", price: 1900, tags: ["trending"] },
  { slug: "off-duty-cap", name: "Off Duty Cap", category: "fashion", description: "Washed black cotton, five panels, and an understated shape you can reach for on repeat.", alt: "Washed black five-panel cap", price: 1800, compareAt: 2400, tags: ["trending"] },
  { slug: "day-trip-tumbler", name: "Day Trip Tumbler", category: "lifestyle", description: "A sage steel tumbler with a low-profile lid for your desk, cup holder, or morning walk.", alt: "Sage insulated steel tumbler with a clear lid", price: 2200, compareAt: 3000, tags: ["trending", "new"] },
  { slug: "transit-tee", name: "Transit Tee", category: "fashion", description: "A heavyweight cotton tee in bone white, with dropped shoulders and a roomy fit.", alt: "Bone-white oversized cotton T-shirt with a ribbed crewneck", price: 2800, variants: ["S", "M", "L", "XL"], tags: ["new"] },
  { slug: "studio-hoodie", name: "Studio Hoodie", category: "fashion", description: "A graphite pullover in heavyweight fleece, with a kangaroo pocket and ribbed cuffs.", alt: "Graphite pullover hoodie with a kangaroo pocket and ribbed cuffs", price: 5400, variants: ["S", "M", "L", "XL"], tags: ["new"] },
  { slug: "carbon-straight-jeans", name: "Carbon Straight Jeans", category: "fashion", description: "Loose straight-leg jeans in washed carbon denim, with a full-length hem.", alt: "Washed black straight-leg denim jeans", price: 6400, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "slate-straight-jeans", name: "Slate Straight Jeans", category: "fashion", description: "Relaxed straight-leg jeans in medium-wash slate denim with classic five-pocket styling.", alt: "Slate-gray relaxed straight-leg denim jeans", price: 6400, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "night-court-sneaker", name: "Night Court Sneaker", category: "sneakers", description: "A low-profile court sneaker in black-on-black, with a flat rubber cupsole and a perforated toe.", alt: "Black low-top court sneaker with a black cupsole", price: 6500, variants: sneakerSizes, tags: ["new", "trending"] },
  { slug: "field-cargo-pants", name: "Field Cargo Pants", category: "fashion", description: "Wide-leg olive cotton cargos with generous flap pockets and a full-length hem.", alt: "Olive wide-leg cargo trousers with thigh flap pockets", price: 6900, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "chalk-court-sneaker", name: "Chalk Court Sneaker", category: "sneakers", description: "A slim chalk-white court shoe with stone suede overlays and a cream cupsole.", alt: "Chalk and stone court sneaker with a cream rubber sole", price: 6500, variants: sneakerSizes, tags: ["new", "trending"] },
  { slug: "oxblood-utility-jacket", name: "Oxblood Utility Jacket", category: "fashion", description: "A cropped oxblood twill jacket with a pointed collar and two flap chest pockets.", alt: "Cropped burgundy utility jacket with two chest pockets", price: 8400, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "curve-barrel-jeans", name: "Curve Barrel Jeans", category: "fashion", description: "High-waisted indigo jeans with a curved leg, shaped seams and a tapered ankle.", alt: "Medium-indigo barrel-leg denim jeans", price: 7200, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "terrace-rugby", name: "Terrace Rugby", category: "fashion", description: "A heavyweight rugby shirt with burgundy-and-cream stripes, ribbed cuffs and a contrast collar.", alt: "Long-sleeve burgundy and cream striped rugby shirt", price: 5200, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "wide-twill-chinos", name: "Wide Twill Chinos", category: "fashion", description: "Stone khaki twill, a roomy straight leg and a single front pleat on each side.", alt: "Stone khaki wide-leg chinos with front pleats", price: 6200, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "cinch-shell-jacket", name: "Cinch Shell Jacket", category: "fashion", description: "A forest-green zip shell with a stand collar, angled pockets and a gathered waist.", alt: "Forest-green shell jacket with a cinched waist", price: 8900, variants: apparelSizes, tags: ["new", "trending"] },
  { slug: "adidas-samba-og", name: "adidas Samba OG", category: "sneakers", description: "A low-profile football trainer with a suede T-toe and a gum sole.", alt: "Photograph of adidas Samba OG sneakers", price: 10000, variants: sneakerSizes, tags: ["trending"],
    photo: { src: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Adidas_Samba_OG.jpg", by: "LeDroider", credit: "https://commons.wikimedia.org/wiki/File:Adidas_Samba_OG.jpg" } },
  { slug: "asics-gel-1130", name: "ASICS GEL-1130", category: "sneakers", description: "A mesh runner with layered overlays and a turn-of-the-millennium silhouette.", alt: "Photograph of ASICS GEL-1130 sneakers", price: 10000, variants: sneakerSizes, tags: ["trending"],
    photo: { src: "https://upload.wikimedia.org/wikipedia/commons/3/35/Asics_Gel-1130.jpg", by: "LeDroider", credit: "https://commons.wikimedia.org/wiki/File:Asics_Gel-1130.jpg" } },
  { slug: "new-balance-1906r", name: "New Balance 1906R", category: "sneakers", description: "An archive-inspired tech runner with open mesh, a layered upper and a structured heel.", alt: "Photograph of New Balance 1906R sneakers", price: 15500, variants: sneakerSizes, tags: ["trending"],
    photo: { src: "https://upload.wikimedia.org/wikipedia/commons/7/7e/New_Balance_1906R.jpg", by: "LeDroider", credit: "https://commons.wikimedia.org/wiki/File:New_Balance_1906R.jpg" } },
  { slug: "nike-air-force-1", name: "Nike Air Force 1", category: "sneakers", description: "A court classic with a perforated toe and a thick, flat basketball sole.", alt: "Photograph of Nike Air Force 1 sneakers", price: 11500, variants: sneakerSizes, tags: ["trending"],
    photo: { src: "https://upload.wikimedia.org/wikipedia/commons/5/5c/Air_Force_1.JPG", by: "Xanor", credit: "https://commons.wikimedia.org/wiki/File:Air_Force_1.JPG" } },
  { slug: "lumen-high", name: "Lumen High", category: "sneakers", description: "A padded leather-look high-top with a hook-and-loop ankle strap and a rechargeable light-up sole.", alt: "Lumen High sneaker with a light-up sole", price: 14900, variants: atelierSizes, tags: [],
    images: shoes("lumen-high-red", "lumen-high-black", "lumen-high-red-pair", "lumen-high-black-pair") },
  { slug: "lumen-low", name: "Lumen Low", category: "sneakers", description: "A clean white low-top with a smooth upper, flat laces and a rechargeable light-up sole.", alt: "Lumen Low white sneaker with a light-up sole", price: 14900, variants: atelierSizes, tags: [],
    images: shoes("lumen-low-white-pink", "lumen-low-white-pink-angle", "lumen-low-white-violet-pair", "lumen-low-lineup") },
  { slug: "retro-high", name: "Retro High", category: "sneakers", description: "A retro basketball high-top with a padded ankle collar, stitched leather overlays and a flat rubber sole.", alt: "Retro High leather basketball sneaker", price: 14900, variants: atelierSizes, tags: ["shoe-atelier"],
    colourways: shoeColours("retro-high", ["royal-blue-black", "Royal blue / black"], ["all-black", "All black"], ["light-grey-white", "Light grey / white"], ["grey-white", "Slate grey / white"]) },
  { slug: "mesh-runner", name: "Mesh Runner", category: "sneakers", description: "An open-mesh runner with suede overlays and a sculpted foam sole.", alt: "Mesh Runner sneaker with a sculpted foam sole", price: 14900, variants: atelierSizes, tags: ["shoe-atelier"],
    colourways: shoeColours("mesh-runner", ["light-grey-white", "Light grey / white"], ["all-black", "All black"], ["grey-white", "Slate grey / white"], ["blue-black", "Blue / black"]) },
  { slug: "leather-court", name: "Leather Court", category: "sneakers", description: "A low-profile leather court shoe with a perforated toe and a stitched rubber cupsole.", alt: "Leather Court low-top sneaker", price: 14900, variants: atelierSizes, tags: ["shoe-atelier"],
    colourways: shoeColours("leather-court", ["white-red", "White / red"], ["all-black", "All black"], ["grey-white", "Grey / white"], ["blue-black", "Blue / black"]) },
];

export function productImage(slug: string) {
  const product = products.find((item) => item.slug === slug);
  return product?.colourways?.[0]?.image ?? product?.images?.[0] ?? product?.photo?.src ?? `/products/${slug}.webp`;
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

export function collectionProducts(collection: string, catalog = products) {
  switch (collection) {
    case "trending": return catalog.filter((product) => product.tags.includes("trending"));
    case "new": return catalog.filter((product) => product.tags.includes("new"));
    case "deals": return catalog.filter((product) => (product.compareAt ?? 0) > product.price);
    case "under": return catalog.filter((product) => product.price < 2500);
    case "shoe-atelier": return catalog.filter((product) => product.tags.includes("shoe-atelier"));
    default: return catalog.filter((product) => product.category === collection);
  }
}

export const collectionTitles: Record<string, string> = {
  trending: "Trending right now.",
  new: "New arrivals.",
  deals: "Good finds. Better prices.",
  under: "Little finds. Smaller prices.",
  "shoe-atelier": "Shoe Atelier",
  ...Object.fromEntries(categories.map(({ slug, label }) => [slug, label])),
};

export const productSorts = {
  "": "Recommended",
  new: "New arrivals",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;

export function sortProducts(items: Product[], sort?: string) {
  switch (sort) {
    case "new": return [...items].sort((a, b) => Number(b.tags.includes("new")) - Number(a.tags.includes("new")));
    case "price-asc": return [...items].sort((a, b) => a.price - b.price);
    case "price-desc": return [...items].sort((a, b) => b.price - a.price);
    default: return items;
  }
}
