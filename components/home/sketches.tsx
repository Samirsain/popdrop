/**
 * The line drawings of the owner's prototype (D:/site.txt and D:/index.txt, 19 Dec 2026), plus a price tag in the same hand.
 * Solid strokes carry data-draw and pathLength 1, so HomeMotion can draw them in; dashed stitch lines and orange marks are fixed.
 */
const line = { "data-draw": "", pathLength: 1 } as const;
const stitch = { strokeDasharray: "3 5" } as const;
const mark = "var(--color-accent)";

const drawings = {
  bag: <g transform="translate(-50 -35)">
    <path {...line} d="M132 122C132 42 268 42 268 122" /><path {...line} d="M150 122C150 64 250 64 250 122" />
    <rect {...line} x="122" y="112" width="20" height="26" rx="3" /><rect {...line} x="258" y="112" width="20" height="26" rx="3" />
    <path {...line} d="M80 132H320Q331 132 332 143L350 318Q351 330 339 330H61Q49 330 50 318L68 143Q69 132 80 132Z" />
    <path {...stitch} d="M84 142H316L333 312H67Z" /><path {...line} d="M70 134H330L322 214Q200 252 78 214Z" />
    <path {...stitch} d="M80 144H320L313 206Q200 240 87 206Z" /><rect {...line} x="184" y="212" width="32" height="28" rx="4" />
    <circle {...line} cx="200" cy="226" r="5" stroke={mark} />
  </g>,
  invoice: <>
    <path {...line} d="M70 30H200L240 70V270H70Z" /><path {...line} d="M200 30V70H240" />
    <path {...line} d="M96 92H170" /><path {...line} d="M96 116H214" /><path {...line} d="M96 140H214" /><path {...line} d="M96 164H190" />
    <path {...stitch} d="M96 200H214" /><path {...line} d="M96 224H150" /><path {...line} d="M180 224H214" />
    <path {...line} d="M174 238H220" stroke={mark} />
  </>,
  tag: <>
    <path {...line} d="M44 148L148 44H244Q256 44 256 56V152L152 256Q143 265 134 256L44 166Q35 157 44 148Z" />
    <path {...stitch} d="M58 157L154 61H239V146L143 242Z" /><circle {...line} cx="214" cy="86" r="13" />
    <path {...line} d="M214 86C236 52 262 62 270 30" />
    <path {...line} d="M112 158L166 180" stroke={mark} /><circle {...line} cx="132" cy="186" r="9" stroke={mark} /><circle {...line} cx="148" cy="150" r="9" stroke={mark} />
  </>,
  box: <>
    <path {...line} d="M150 60L250 110V210L150 260L50 210V110Z" /><path {...line} d="M50 110L150 160L250 110" /><path {...line} d="M150 160V260" />
    <path {...stitch} d="M100 85L200 135V170" /><path {...line} d="M74 150L118 172V200L74 178Z" stroke={mark} />
  </>,
};
export type SketchName = keyof typeof drawings;

export function Sketch({ name }: { name: SketchName }) {
  return (
    <svg className="sketch" viewBox="0 0 300 300" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {drawings[name]}
    </svg>
  );
}
