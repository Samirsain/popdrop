import Image from "next/image";

const icon = "/brand/popdrops-favicon.svg";

// Skyline blocks are laid out once; the strip is drawn twice so the drift loops seamlessly.
const heights = [90, 130, 70, 150, 110, 60, 140, 95, 120, 75, 160, 100];
const blocks = heights.map((h, i) => ({ h, w: 44 + (i % 3) * 14, x: 0 }));
blocks.forEach((block, i) => { if (i) block.x = blocks[i - 1].x + blocks[i - 1].w + 10; });
const stripWidth = blocks[blocks.length - 1].x + blocks[blocks.length - 1].w + 10;

function Skyline() {
  return (
    <svg viewBox={`0 0 ${stripWidth} 170`} fill="rgb(28 26 23 / .16)">
      {blocks.map(({ x, w, h }) => (
        <g key={x}>
          <rect x={x} y={170 - h} width={w} height={h} />
          {Array.from({ length: Math.ceil((h - 18) / 18) }, (_, row) => (
            <g key={row} fill="rgb(255 255 255 / .14)">
              <rect x={x + 10} y={178 - h + row * 18} width={6} height={8} />
              <rect x={x + w - 16} y={178 - h + row * 18} width={6} height={8} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function Wheel({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy={128} r={20} fill="#1C1A17" />
      <circle cx={cx} cy={128} r={9} fill="#F5F4F0" />
      <g className="ds-spokes" fill="#1C1A17"><rect x={cx - 1.5} y={120} width={3} height={16} /><rect x={cx - 8} y={126.5} width={16} height={3} /></g>
    </g>
  );
}

/** The crate is the dropped box at 1/1.2 scale, so the box hopping onto the rack reads as one object. */
function Scooter() {
  return (
    <svg className="ds-scooter" viewBox="0 0 240 160">
      <g className="ds-puffs" fill="#D9D3C9"><circle cx={16} cy={120} r={6} /><circle cx={16} cy={120} r={5} /></g>
      <g className="ds-body"><g className="ds-ride">
        <g className="ds-crate">
          <rect x={18} y={40} width={60} height={48} fill="#C8925E" />
          <rect x={68} y={40} width={10} height={48} fill="#B67F4C" />
          <rect x={18} y={40} width={60} height={8.6} fill="#F26A1F" />
          <image href={icon} x={36.6} y={57.3} width={22.8} height={22.8} transform="rotate(-6 48 68.7)" />
        </g>
        <rect x={22} y={88} width={58} height={5} rx={2} fill="#1C1A17" />
        <path d="M24 120 C24 100 40 92 64 92 H112 L122 120 Z" fill="#1C1A17" />
        <rect x={66} y={83} width={50} height={11} rx={5.5} fill="#3A3631" />
        <rect x={110} y={112} width={58} height={8} rx={4} fill="#1C1A17" />
        <path d="M158 120 L174 62 H187 L172 120 Z" fill="#1C1A17" />
        <path d="M164 113 Q188 97 212 116" fill="none" stroke="#1C1A17" strokeWidth={7} strokeLinecap="round" />
        <circle cx={191} cy={73} r={5} fill="#FFD27A" />
        <path d="M100 86 L134 92 L143 111" fill="none" stroke="#3A3631" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M98 84 L118 48" fill="none" stroke="#F5F4F0" strokeWidth={21} strokeLinecap="round" />
        <path d="M121 52 L170 61" fill="none" stroke="#F5F4F0" strokeWidth={9} strokeLinecap="round" />
        <line x1={166} y1={61} x2={190} y2={56} stroke="#1C1A17" strokeWidth={6} strokeLinecap="round" />
        <circle cx={126} cy={29} r={16} fill="#F5F4F0" />
        <path d="M128 22 H143 Q145 33 137 37 H128 Z" fill="#1C1A17" />
        <path d="M113 28 H122 L117 36 H108 Z" fill="#F26A1F" />
      </g></g>
      <Wheel cx={62} />
      <Wheel cx={190} />
    </svg>
  );
}

/** Order confirmed: the box is sealed and stamped, the rider loads it, then rides on a loop. CSS only, in globals.css. */
export function DeliveryScene() {
  return (
    <div className="delivery-scene" aria-hidden="true">
      <div className="ds-skyline"><div className="ds-track"><Skyline /><Skyline /></div></div>
      <div className="ds-road" />
      <span className="ds-check" />
      <div className="ds-box">
        <span className="ds-flap" data-side="left" />
        <span className="ds-flap" data-side="right" />
        <span className="ds-tape" />
        <Image className="ds-sticker" src={icon} alt="" width={192} height={192} unoptimized />
      </div>
      <div className="ds-bike">
        <span className="ds-speed"><span /><span /><span /></span>
        <Scooter />
      </div>
    </div>
  );
}
