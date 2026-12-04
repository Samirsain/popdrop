import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductDetails } from "@/components/product-details";
import { categoryLabel, products } from "@/lib/catalog";

type Properties = { params: Promise<{ slug: string }>; searchParams: Promise<{ size?: string | string[]; colour?: string | string[] }> };

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Properties) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params, searchParams }: Properties) {
  const [{ slug }, { size, colour }] = await Promise.all([params, searchParams]);
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const inAtelier = product.tags.includes("shoe-atelier");
  const sameCategory = products.filter((item) => item.slug !== slug && item.category === product.category);
  const related = inAtelier
    ? [...sameCategory.filter((item) => item.tags.includes("shoe-atelier")), ...sameCategory.filter((item) => !item.tags.includes("shoe-atelier"))].slice(0, 3)
    : sameCategory.slice(0, 3);
  const initialColour = typeof colour === "string" ? colour : undefined;
  const initialSize = typeof size === "string" && product.variants?.includes(size) ? size : undefined;
  return (
    <div className="shell interior section product-page">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href={`/collections/${inAtelier ? "shoe-atelier" : product.category}`}>{inAtelier ? "Shoe Atelier" : categoryLabel(product.category)}</Link> / <span aria-current="page">{product.name}</span></nav>
      <ProductDetails key={JSON.stringify([slug, initialColour, initialSize])} product={product} initialColour={initialColour} initialSize={initialSize} />
      <div className="product-policies"><Link href="/shipping">Shipping</Link><Link href="/returns">Returns</Link></div>
      {related.length > 0 && <section className="related"><h2>You may also like.</h2><div className="product-grid deals-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div></section>}
    </div>
  );
}
