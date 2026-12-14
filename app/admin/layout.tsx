import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="order-desk">
      <a className="skip-link" href="#admin-main">Skip to orders</a>
      <header className="desk-header">
        <div className="desk-shell">
          <Link className="desk-brand" href="/admin" aria-label="POPDROPS Order desk">
            <Image src="/brand/popdrops-primary-dark.svg" alt="" width={150} height={27} />
            <span>Order desk</span>
          </Link>
          <nav className="desk-nav" aria-label="Desk">
            <Link href="/admin">Orders</Link>
            <Link href="/admin/reviews">Reviews</Link>
            <Link className="desk-storefront" href="/">Storefront <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </nav>
        </div>
      </header>
      <main className="desk-shell desk-main" id="admin-main">{children}</main>
    </div>
  );
}
