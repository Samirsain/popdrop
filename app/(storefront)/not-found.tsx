import Link from "next/link";
import { EditorialCover } from "@/components/graphic";

export default function NotFound() {
  return (
    <EditorialCover id="not-found" className="missing-cover">
      <h1>This page has sold out.</h1>
      <p className="lead">The page you were after is not in the store any more.</p>
      <div className="hero-actions">
        <Link href="/shop" className="button">Shop all products</Link>
        <Link href="/categories" className="text-link">Browse categories</Link>
      </div>
    </EditorialCover>
  );
}
