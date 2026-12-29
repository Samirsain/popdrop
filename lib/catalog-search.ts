import { brandOf, categories, products, productTypes, shopCategories, shopProducts, type Category, type Product } from "./catalog";

export const maxSearchLength = 100;

export function searchQuery(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, maxSearchLength) : "";
}

const normalize = (value: string) =>
  value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const words = (value: string) => normalize(value).split(" ").filter(Boolean);

const aliases: Record<Category, string> = {
  sneakers: "sneaker sneakers shoes shoe trainers footwear kicks boots runners heels sandals slippers mules",
  watches: "watch timepiece timepieces",
  fashion: "clothes clothing apparel streetwear outfits tops bottoms jackets hoodies dresses dress skirt blazer knitwear",
  bags: "bag bags handbag handbags purse purses tote totes crossbody shoulder luxury",
  figures: "figure figures action toy toys collectible collectibles anime marvel dc kaiju",
  glasses: "glasses sunglasses shades sunnies eyewear readers reading polarized aviator wayfarer",
};

const categoryWords = new Map(categories.map((category) => [
  category.slug, words(`${category.label} ${aliases[category.slug]}`),
]));

const index = new Map(products.map((product) => [
  product.slug,
  {
    name: normalize(product.name),
    nameWords: words(`${product.name} ${brandOf(product)}`),
    descriptions: words([
      product.description,
      ...(product.variants ?? []),
      ...product.tags,
      ...(product.colourways?.map(({ label }) => label) ?? []),
    ].join(" ").replace(/\bgray\b/gi, "gray grey")),
  },
]));

export function matchingCategories(query: string) {
  const terms = words(query);
  return terms.length ? shopCategories.filter(({ slug }) => terms.every((term) =>
    categoryWords.get(slug)?.some((word) => word.startsWith(term)),
  )) : [];
}

function nearMatch(left: string, right: string) {
  if (left.length < 4 || !/^[a-z]+$/.test(left) || !/^[a-z]+$/.test(right)
    || Math.abs(left.length - right.length) > 1) return false;
  const longer = left.length >= right.length ? left : right;
  const shorter = left.length >= right.length ? right : left;
  const i = [...shorter].findIndex((letter, offset) => letter !== longer[offset]);
  if (i < 0) return true;
  if (longer.length > shorter.length) return longer.slice(i + 1) === shorter.slice(i);
  return longer.slice(i + 1) === shorter.slice(i + 1)
    || (longer[i] === shorter[i + 1] && longer[i + 1] === shorter[i] && longer.slice(i + 2) === shorter.slice(i + 2));
}

function wordScore(term: string, candidates: readonly string[], weight: number) {
  if (candidates.includes(term)) return weight + 1;
  if (term.endsWith("s") && term.length > 3 && candidates.includes(term.slice(0, -1))) return weight + 1;
  return candidates.some((word) => word.startsWith(term)) ? weight : 0;
}

/** True for a word that names a product type ("boots", "dress"), which its own tag answers better than its whole aisle. */
const typeTags = Object.values(productTypes).flat().map(([tag]) => tag);
const namesType = (term: string) => typeTags.some((tag) => tag.startsWith(term) && tag.length - term.length <= 2);

export function findProducts(query: string, catalog: Product[] = shopProducts) {
  const normalized = normalize(query);
  const terms = words(query);
  if (!terms.length) return { items: [], approximate: false };

  const scored = catalog.flatMap((product) => {
    const entry = index.get(product.slug);
    if (!entry) return [];
    const category = categoryWords.get(product.category) ?? [];
    let score = entry.name === normalized ? 25 : entry.name.startsWith(normalized) ? 12 : 0;
    let approximate = false;

    for (const term of terms) {
      const weight = wordScore(term, entry.nameWords, 7)
        || wordScore(term, product.tags, 4)
        || (namesType(term) ? 0 : wordScore(term, category, 4))
        || wordScore(term, entry.descriptions, 1);
      if (weight) {
        score += weight;
      } else if (!approximate && [...entry.nameWords, ...category].some((word) => nearMatch(term, word))) {
        approximate = true;
      } else {
        return [];
      }
    }
    return [{ product, score, approximate }];
  });

  const exact = scored.filter((entry) => !entry.approximate);
  const best = exact.length ? exact : scored;
  return {
    items: best.sort((first, second) => second.score - first.score).map(({ product }) => product),
    approximate: exact.length === 0 && best.length > 0,
  };
}

export type CatalogQuery = { q?: string; category?: string; sort?: string; gender?: string; type?: string; brand?: string };

/** A catalog URL; parameters keep a fixed order so the same filters always share one URL. */
export function catalogHref(path: string, query: CatalogQuery = {}) {
  const params = new URLSearchParams();
  for (const key of ["q", "category", "gender", "type", "brand", "sort"] as const) if (query[key]) params.set(key, query[key]);
  return params.size ? `${path}?${params}` : path;
}
