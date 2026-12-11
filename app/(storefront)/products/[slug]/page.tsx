import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductDetails } from "@/components/product-details";
import { ProductReviews } from "@/components/reviews";
import { brandOf, categories, pairFor, products, shopProducts } from "@/lib/catalog";
import { summarize } from "@/lib/reviews";
import { getReviews, reviewsEnabled } from "@/lib/supabase/reviews";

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
  const aisle = categories.find(({ slug: category }) => category === product.category);
  const pair = pairFor(slug);
  const partner = pair && (pair.top.slug === slug ? pair.bottom : pair.top);
  const brand = brandOf(product);
  const sameBrand = shopProducts.filter((item) => item.slug !== slug && item.slug !== partner?.slug && brandOf(item) === brand);
  const sameAisle = shopProducts.filter((item) => item.slug !== slug && item.slug !== partner?.slug && item.category === product.category && brandOf(item) !== brand);
  const related = [...sameBrand, ...sameAisle].slice(0, 4);
  const initialColour = typeof colour === "string" ? colour : undefined;
  const initialSize = typeof size === "string" && product.variants?.includes(size) ? size : undefined;
  const reviewsOpen = reviewsEnabled();
  const reviews = reviewsOpen ? await getReviews(slug) : null;
  const summary = summarize(reviews?.map(({ rating }) => rating) ?? []);

  return (
    <div className="product-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol role="list"><li><Link href="/">Home</Link></li>{aisle && <li><Link href={`/collections/${aisle.slug}`}>{aisle.label}</Link></li>}<li aria-current="page">{product.name}</li></ol>
        </nav>
        <ProductDetails key={JSON.stringify([slug, initialColour, initialSize])} product={product} initialColour={initialColour} initialSize={initialSize}
          rating={reviews ? { average: summary.average, count: summary.count } : undefined} />
      </div>
      <ProductReviews slug={slug} name={product.name} reviews={reviews} summary={summary} open={reviewsOpen} />
      {partner && (
        <section className="section section-soft" aria-labelledby="pair-title">
          <div className="container pair-feature">
            <div>
              <h2 id="pair-title">Wear it with this.</h2>
              <p className="lead">Picked as the other half of the outfit.</p>
            </div>
            <div className="pair-feature-card"><ProductCard product={partner} /></div>
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="section" aria-labelledby="related-title">
          <div className="container">
            <div className="section-head"><h2 id="related-title">{sameBrand.length ? `More from ${brand}.` : `More in ${aisle?.label ?? "this aisle"}.`}</h2></div>
            <div className="card-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
          </div>
        </section>
      )}
    </div>
  );
}
