import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Countdown } from "./countdown";
import { festival } from "@/lib/festival";

// Uneven fall speeds and offsets so the snow never moves in step.
const flakes = [[6, 7, 0], [18, 9, -3], [31, 8, -5], [47, 10, -1], [58, 7.5, -6], [72, 9.5, -2], [84, 8.5, -4], [94, 11, -7]];

/** Santa on the POPDROPS delivery scooter: flat shapes, drawn by hand in the same style as the delivery scene. */
function SantaScooter() {
  return (
    <svg className="xmas-santa" viewBox="0 0 200 190" aria-hidden="true" focusable="false">
      <circle cx="50" cy="165" r="18" fill="#1C1A17" /><circle cx="50" cy="165" r="7" fill="#E3DED7" />
      <circle cx="152" cy="165" r="18" fill="#1C1A17" /><circle cx="152" cy="165" r="7" fill="#E3DED7" />
      <rect x="42" y="143" width="118" height="16" rx="8" fill="#F26A1F" />
      <path d="M146 150 L156 92" stroke="#F26A1F" strokeWidth="10" strokeLinecap="round" />
      <path d="M148 92 L166 88" stroke="#1C1A17" strokeWidth="6" strokeLinecap="round" />
      <rect x="44" y="100" width="32" height="30" fill="#C9A06A" /><rect x="57" y="100" width="7" height="30" fill="#F26A1F" />
      <ellipse cx="54" cy="98" rx="7" ry="4" fill="#1E4D3A" /><ellipse cx="67" cy="98" rx="7" ry="4" fill="#1E4D3A" />
      <rect x="62" y="128" width="46" height="12" rx="6" fill="#1C1A17" />
      <rect x="88" y="118" width="30" height="26" rx="6" fill="#8E0E18" /><rect x="104" y="136" width="26" height="11" rx="5" fill="#1C1A17" />
      <rect x="72" y="76" width="46" height="54" rx="20" fill="#E01E2B" />
      <rect x="72" y="108" width="46" height="8" fill="#1C1A17" /><rect x="90" y="106.5" width="11" height="11" fill="none" stroke="#D9A441" strokeWidth="2.5" />
      <path d="M108 90 L146 92" stroke="#E01E2B" strokeWidth="12" strokeLinecap="round" /><circle cx="148" cy="92" r="7" fill="#1E4D3A" />
      <circle cx="95" cy="60" r="16" fill="#F2C9A0" />
      <path d="M78 60 Q80 94 95 96 Q110 94 112 60 Q104 72 95 69 Q86 72 78 60 Z" fill="#FFFFFF" />
      <ellipse cx="90" cy="68" rx="6" ry="3" fill="#FFFFFF" /><ellipse cx="101" cy="68" rx="6" ry="3" fill="#FFFFFF" />
      <circle cx="96" cy="63" r="3" fill="#E58A7A" /><circle cx="90" cy="56" r="1.8" fill="#1C1A17" /><circle cx="102" cy="56" r="1.8" fill="#1C1A17" />
      <path d="M79 50 Q84 22 114 28 Q126 34 128 50 L114 46 Q104 42 96 43 Q86 44 79 50 Z" fill="#E01E2B" />
      <rect x="76" y="44" width="40" height="10" rx="5" fill="#FFFFFF" /><circle cx="128" cy="52" r="7" fill="#FFFFFF" />
    </svg>
  );
}

/** The festival band under the hero: the offer, a live countdown and the way into the edit. Render only while festivalOn(). */
export function FestivalBand({ now }: { now: number }) {
  return (
    <section className="xmas-band" aria-labelledby="xmas-title">
      <div className="xmas-snow" aria-hidden="true">
        {flakes.map(([left, duration, delay]) => (
          <i key={left} style={{ left: `${left}%`, animationDuration: `${duration}s`, animationDelay: `${delay}s` }} />
        ))}
      </div>
      <div className="container xmas-grid">
        <div className="xmas-copy">
          <p className="xmas-kicker">The Christmas edit · ends 25 Dec</p>
          <h2 id="xmas-title" className="xmas-title">Extra {festival.extraOff}%<br /> on {festival.picks.length} gift picks</h2>
          <p className="xmas-sub">On top of our 30% under retail. Hoodies, boots, watches and collector figures worth wrapping.</p>
          <Countdown ends={festival.ends} now={now} label={festival.endsLabel} />
          <Link className="button xmas-button" href={`/collections/${festival.slug}`}>Shop the edit <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <SantaScooter />
      </div>
      <div className="xmas-ground" aria-hidden="true" />
    </section>
  );
}
