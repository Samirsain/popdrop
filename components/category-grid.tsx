import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories, productImage } from "@/lib/catalog";

export function CategoryGrid({ eager = false }: { eager?: boolean }) {
  return (
    <div className="category-grid">
      {categories.map((category, index) => (
        <Link className={`category-tile ${index < 2 ? "category-feature" : ""}`} key={category.slug} href={`/collections/${category.slug}`}>
          <div className="category-photo">
            <Image src={productImage(category.image)} alt="" fill sizes={index < 2 ? "45vw" : "(max-width: 960px) 45vw, 24vw"} loading={eager && index < 2 ? "eager" : "lazy"} />
          </div>
          <div className="category-copy"><strong>{category.label}</strong><p>{category.detail}</p></div>
          <span className="category-arrow"><ArrowUpRight size={20} aria-hidden="true" /></span>
        </Link>
      ))}
    </div>
  );
}
