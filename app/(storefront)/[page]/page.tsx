import Link from "next/link";
import { notFound } from "next/navigation";
import { AboutPage } from "@/components/about-page";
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
  if (page === "about") return <AboutPage />;
  return (
    <article>
      <div className="container page-pad copy-page">
        <h1>{content[page].title}</h1>
        {content[page].body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Link href="/shop" className="button button-primary">Shop all products</Link>
      </div>
    </article>
  );
}
