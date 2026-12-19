import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Countdown } from "./countdown";
import { festival } from "@/lib/festival";

// A fixed scatter of snow (no Math.random, so the server and the browser draw the same flakes). Rounded so every
// engine prints the same style string. Kept sparse and on the art's side.
const spread = (i: number, n: number) => Math.round(((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453 % 1) + 1) % 1 * 1000) / 1000;
const flakes = Array.from({ length: 14 }, (_, i) => ({
  left: `${45 + Math.round(spread(i, 1) * 540) / 10}%`,
  size: `${3 + Math.round(spread(i, 2) * 3)}px`,
  duration: `${12 + Math.round(spread(i, 3) * 10)}s`,
  delay: `${-Math.round(spread(i, 4) * 22)}s`,
  drift: `${Math.round(spread(i, 5) * 40) - 20}px`,
  opacity: 0.55 + Math.round(spread(i, 6) * 35) / 100,
}));

/**
 * The festival band under the main hero, after the owner's reference (public/graphics/image copy.png, 15 Dec 2026): warm
 * ivory, the offer, a live countdown and the way into the edit on the left; the owner's 3D Santa and sleigh
 * (public/graphics/Santa’s Festive Sleigh Scene.png, split into public/art/festival-sleigh.webp and festival-branch.webp)
 * on the right, the branch hanging from the top edge. Render only while festivalOn().
 */
export function FestivalBand({ now }: { now: number }) {
  return (
    <section className="xmas-hero" aria-labelledby="xmas-title">
      <div className="xmas-snow" aria-hidden="true">
        {flakes.map((flake, i) => (
          <i key={i} style={{ left: flake.left, width: flake.size, height: flake.size, opacity: flake.opacity, animationDuration: flake.duration, animationDelay: flake.delay, "--drift": flake.drift } as React.CSSProperties} />
        ))}
      </div>
      <svg className="xmas-hills" viewBox="0 0 2000 240" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="xmas-hill-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F8F3EC" /><stop offset="1" stopColor="#EFE7DC" /></linearGradient>
          <linearGradient id="xmas-hill-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#F7F2EA" /></linearGradient>
        </defs>
        <path d="M0 130 C 320 70 640 95 950 140 S 1560 150 2000 80 L2000 240 L0 240 Z" fill="url(#xmas-hill-back)" />
        <path d="M0 196 C 420 136 820 150 1180 188 S 1720 196 2000 160 L2000 240 L0 240 Z" fill="url(#xmas-hill-front)" />
      </svg>
      <Image className="xmas-branch" src="/art/festival-branch.webp" alt="" width={528} height={409} sizes="(max-width: 47.99rem) 40vw, 28vw" />
      <div className="xmas-hero-inner">
        <div className="xmas-copy">
          <p className="xmas-tags">
            <span className="xmas-badge">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M12 1.6l1 2 2.2.3-1.6 1.5.4 2.2L12 6.6l-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#D9A62E" />
                <path d="M12 6.5 7.5 12h2.2L6 16.5h2.6L5 21h14l-3.6-4.5H18L14.3 12h2.2z" fill="#1F6B45" />
                <rect x="10.8" y="21" width="2.4" height="2.4" rx=".4" fill="#8A5A3B" />
              </svg>
              The Christmas edit
            </span>
            <span className="xmas-ends">Ends 25 Dec</span>
          </p>
          <h2 id="xmas-title" className="xmas-title">
            <span>
              Extra {festival.extraOff}%
              <svg className="xmas-sparkle" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 0c.8 6.7 4.6 10.9 12 12-7.4 1.1-11.2 5.3-12 12-.8-6.7-4.6-10.9-12-12C7.4 10.9 11.2 6.7 12 0z" fill="#D9A62E" /></svg>
            </span>
            <span className="xmas-line-two">
              on <em>{festival.picks.length}<svg className="xmas-swoosh" viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 24 C 70 18 150 12 236 6" /></svg></em> Gift Picks
            </span>
          </h2>
          <p className="xmas-sub">On top of our 30% under retail. Sneakers, sunglasses, watches and collector figures worth wrapping.</p>
          <Countdown ends={festival.ends} now={now} label={festival.endsLabel} />
          <Link className="xmas-cta" href={`/collections/${festival.slug}`}>Shop the edit <ArrowRight size={20} aria-hidden="true" /></Link>
        </div>
      </div>
      <div className="xmas-art-wrap">
        <Image className="xmas-art" src="/art/festival-sleigh.webp" alt="Santa waving from a red sleigh piled with presents, between two snowy pine trees"
          width={1400} height={662} sizes="(max-width: 55.99rem) 100vw, 56vw" />
      </div>
    </section>
  );
}
