import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PriceBars } from "@/components/price-bars";
import { ProductCard } from "@/components/product-card";
import { ProductDetails } from "@/components/product-details";
import { ProductRating, ProductReviews, ReviewsLoading } from "@/components/reviews";
import { brandOf, categories, products, shopProducts } from "@/lib/catalog";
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
  const brand = brandOf(product);
  const sameBrand = shopProducts.filter((item) => item.slug !== slug && brandOf(item) === brand);
  const sameAisle = shopProducts.filter((item) => item.slug !== slug && item.category === product.category && brandOf(item) !== brand);
  const related = [...sameBrand, ...sameAisle].slice(0, 4);
  const initialColour = typeof colour === "string" ? colour : undefined;
  const initialSize = typeof size === "string" && product.variants?.includes(size) ? size : undefined;
  const reviewsOpen = reviewsEnabled();
  // Not awaited: the page goes out at once, and the rating and reviews stream in when the database answers.
  const reviews = reviewsOpen ? getReviews(slug) : null;

  return (
    <div className="product-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol role="list"><li><Link href="/">Home</Link></li>{aisle && <li><Link href={`/collections/${aisle.slug}`}>{aisle.label}</Link></li>}<li aria-current="page">{product.name}</li></ol>
        </nav>
        <ProductDetails key={JSON.stringify([slug, initialColour, initialSize])} product={product} initialColour={initialColour} initialSize={initialSize}
          rating={reviews && <Suspense fallback={<span className="pdp-rating" aria-hidden="true" />}><ProductRating reviews={reviews} /></Suspense>} />
      </div>
      <PriceBars product={product} />
      <Suspense fallback={<ReviewsLoading />}><ProductReviews slug={slug} name={product.name} reviews={reviews} open={reviewsOpen} /></Suspense>
      {related.length > 0 && (
        <section className="section" aria-labelledby="related-title">
          <div className="container">
            <div className="section-top"><h2 id="related-title" className="display-head">More {sameBrand.length ? "from" : "in"} <em>{sameBrand.length ? brand : aisle?.label ?? "this aisle"}.</em></h2></div>
            <div className="card-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div>
          </div>
        </section>
      )}
    </div>
  );
}
