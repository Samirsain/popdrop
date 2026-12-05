import Image from "next/image";
import Link from "next/link";
import { RegionSelect } from "./header";
import { LastOrderLink } from "./order-confirmation";

const links = [
  { title: "Shop", pages: [["All drops", "/shop"], ["Categories", "/categories"], ["Trending", "/collections/trending"], ["New arrivals", "/collections/new"], ["Best deals", "/collections/deals"], ["Saved finds", "/saved"]] },
  { title: "Help", pages: [["Contact", "/contact"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["FAQ", "/faq"]] },
  { title: "POPDROPS", pages: [["About", "/about"], ["Privacy", "/privacy"], ["Terms", "/terms"]] },
];

export function Footer({ showAccount }: { showAccount: boolean }) {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" aria-label="POPDROPS home"><Image src="/brand/popdrops-primary-dark.svg" alt="POPDROPS" width={204} height={36} /></Link>
            <p>Find What&apos;s Popping.</p><span>The Internet&apos;s Best Finds.</span>
          </div>
          {links.map((group) => <nav key={group.title} aria-label={group.title}><h2>{group.title}</h2>{group.pages.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}{group.title === "Help" && <>{showAccount && <Link href="/account" prefetch={false}>Your account</Link>}<LastOrderLink /></>}</nav>)}
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} POPDROPS <span>Storefront preview · mock products and prices.</span></p>
          <RegionSelect id="footer-region" />
        </div>
      </div>
    </footer>
  );
}
