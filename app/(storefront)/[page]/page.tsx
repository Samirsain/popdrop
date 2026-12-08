import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialCover } from "@/components/graphic";
import { pickGraphic } from "@/lib/graphics";
import { brands, shopProducts } from "@/lib/catalog";

const content: Record<string, { title: string; body: string[] }> = {
  about: { title: "Real brands, 30% under retail.", body: [
    `POPDROPS stocks ${shopProducts.length} real products from ${brands.length} brands across fashion, footwear and watches.`,
    "Every price is set 30% under the brand's own US retail, and every label shows both prices so you can check the saving.",
  ] },
  contact: { title: "Contact", body: ["Customer support details will be published before the store opens for real orders."] },
  shipping: { title: "Shipping", body: ["Shipping destinations, rates and delivery times will be published before the store opens for real orders. Test orders do not ship."] },
  returns: { title: "Returns", body: ["The return policy will be published before the store opens for real orders."] },
  faq: { title: "Questions", body: [
    "How are prices set? Each product is priced 30% under the brand's own US retail, which is shown struck through on every label.",
    "Can I place an order? You can place a test order. Checkout runs in test mode, no payment is taken and nothing ships. Find your confirmation with View last order in the footer.",
  ] },
  privacy: { title: "Privacy", body: ["This preview keeps your bag, saved finds, chosen region and last order reference in this browser. The full privacy policy will be published before launch."] },
  terms: { title: "Terms", body: ["POPDROPS is a preview store. Purchase terms will be published before the store opens for real orders."] },
};

type Properties = { params: Promise<{ page: string }> };

export function generateStaticParams() {
  return Object.keys(content).map((page) => ({ page }));
}

export async function generateMetadata({ params }: Properties) {
  const { page } = await params;
  return Object.hasOwn(content, page) ? { title: content[page].title } : {};
}

export default async function ContentPage({ params }: Properties) {
  const { page } = await params;
  if (!Object.hasOwn(content, page)) notFound();
  return (
    <article>
      {page === "about" && <EditorialCover id={pickGraphic("art-about", "about-hero") ?? "about-hero"} className="about-cover"><h1>{content[page].title}</h1></EditorialCover>}
      <div className="container page-pad copy-page">
        {page !== "about" && <h1>{content[page].title}</h1>}
        {content[page].body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Link href="/shop" className="button button-primary">Shop all products</Link>
      </div>
    </article>
  );
}
