import { products, type Product } from "./catalog";
import { localPrice, productPrice, type Pricing } from "./markets";

export type BagItem = { slug: string; variant: string; colour?: string };
export type BagLine = BagItem & { qty: number };
export const maxBagQuantity = 10;
export const maxCheckoutLines = 20;

export function bagKey({ slug, variant, colour }: BagItem) {
  return JSON.stringify([slug, variant, colour]);
}

export function resolveItem(product: Product, { variant, colour }: BagItem): BagItem | undefined {
  if (product.variants ? !product.variants.includes(variant) : variant !== "") return;
  if (colour !== undefined && !product.colourways?.some((option) => option.id === colour)) return;
  return { slug: product.slug, variant, colour: colour ?? product.colourways?.[0]?.id };
}

export function describeLine(line: BagLine, pricing: Pricing) {
  const product = products.find(({ slug }) => slug === line.slug);
  if (!product) return null;
  const colour = product.colourways?.find(({ id }) => id === line.colour);
  return {
    ...line,
    product,
    colourway: colour,
    label: [product.name, colour?.label, line.variant].filter(Boolean).join(" · "),
    total: productPrice(product, pricing) * line.qty,
    retail: localPrice(product.compareAt ?? product.price, pricing) * line.qty,
  };
}

export function validateBag(input: unknown): BagLine[] | null {
  if (!Array.isArray(input) || !input.length || input.length > maxCheckoutLines) return null;
  const lines = new Map<string, BagLine>();
  for (const line of input) {
    if (!line || typeof line !== "object" || typeof line.slug !== "string" || typeof line.variant !== "string"
      || (line.colour !== undefined && typeof line.colour !== "string")
      || !Number.isInteger(line.qty) || line.qty < 1 || line.qty > maxBagQuantity) return null;
    const product = products.find(({ slug }) => slug === line.slug);
    const item = product && resolveItem(product, line);
    if (!item || lines.has(bagKey(item))) return null;
    lines.set(bagKey(item), { ...item, qty: line.qty });
  }
  return [...lines.values()];
}
