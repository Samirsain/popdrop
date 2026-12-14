import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Countdown } from "./countdown";
import { festival } from "@/lib/festival";

/**
 * The festival band under the hero: the offer, a live countdown and the way into the edit, as page text,
 * beside the owner's Santa illustration (public/art/festival-santa.webp) on the cream-pink of its own glow.
 * Render only while festivalOn().
 */
export function FestivalBand({ now }: { now: number }) {
  return (
    <section className="xmas-band" aria-labelledby="xmas-title">
      <div className="container xmas-grid">
        <div className="xmas-copy">
          <p className="xmas-kicker">The Christmas edit · ends 25 Dec</p>
          <h2 id="xmas-title" className="xmas-title">Extra {festival.extraOff}%<br /> on {festival.picks.length} gift picks</h2>
          <p className="xmas-sub">On top of our 30% under retail. Hoodies, boots, watches and collector figures worth wrapping.</p>
          <Countdown ends={festival.ends} now={now} label={festival.endsLabel} />
          <Link className="button xmas-button" href={`/collections/${festival.slug}`}>Shop the edit <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <Image className="xmas-art" src="/art/festival-santa.webp" alt="Santa waving from a red sleigh piled with presents"
          width={1774} height={887} sizes="(max-width: 47.99rem) 100vw, 58vw" />
      </div>
    </section>
  );
}
