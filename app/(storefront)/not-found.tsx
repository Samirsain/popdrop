import Link from "next/link";

export default function NotFound() {
  return <div className="shell interior section copy-page"><h1>This drop wandered off.</h1><p>Explore the shop to find something else worth a look.</p><Link href="/shop" className="button button-primary">Shop the drops</Link></div>;
}
