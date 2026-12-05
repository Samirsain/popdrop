import Link from "next/link";
import { notFound } from "next/navigation";

const content: Record<string, { title: string; body: string }> = {
  about: { title: "Discovery is the good part.", body: "POPDROPS is a place to find the products catching our eye, from gadgets and sneakers to collectibles and the everyday things you end up reaching for. We like a good find at an accessible price. Find what's popping." },
  contact: { title: "Contact", body: "Customer support details will be available when the storefront launches." },
  shipping: { title: "Shipping", body: "Shipping destinations, rates, and delivery estimates will be published before orders open." },
  returns: { title: "Returns", body: "The return policy will be published before orders open." },
  faq: { title: "Frequently asked questions", body: "You can browse mock products, choose a region, and place a test order. Find your confirmation using View last order in the footer. Test orders use demo payment details and do not ship." },
  privacy: { title: "Privacy", body: "This preview stores your bag, saved finds, selected region, and last order reference in this browser. The full privacy policy will be published before launch." },
  terms: { title: "Terms", body: "The storefront is a product preview. Purchase terms will be published before orders open." },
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
  return <div className="shell interior section copy-page"><h1>{content[page].title}</h1><p>{content[page].body}</p><Link href="/shop" className="button button-primary">Browse drops</Link></div>;
}
