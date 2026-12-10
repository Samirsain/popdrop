import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialCover } from "@/components/graphic";
import { pickGraphic } from "@/lib/graphics";
import { contentPages as content } from "@/lib/content-pages";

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
