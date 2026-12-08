import Image from "next/image";
import type { ReactNode } from "react";
import { graphicAlt, graphics, graphicSrc, type GraphicId } from "@/lib/graphics";

/** An artwork slot (work.md or codex-banner.md): the delivered file when it exists, otherwise the real-photo fallback passed as children. */
export function Graphic({ id, className, sizes, preload = false, children }: {
  id: GraphicId;
  className?: string;
  sizes: string;
  preload?: boolean;
  children?: ReactNode;
}) {
  const src = graphicSrc(id, { versioned: true });
  const { width, height } = graphics[id];
  const alt = graphicAlt(id);
  if (!src && !children) return null;
  return (
    <div className={className} data-graphic={id} data-delivered={Boolean(src)}>
      {src
        ? <Image className="graphic-art" src={src} alt={alt} width={width} height={height} sizes={sizes} unoptimized loading={preload ? "eager" : "lazy"} fetchPriority={preload ? "high" : undefined} />
        : children}
    </div>
  );
}

export function EditorialCover({ id, className, children }: { id?: GraphicId; className?: string; children: ReactNode }) {
  const hasArt = Boolean(id && graphicSrc(id));
  return (
    <div className={className ? `editorial-cover ${className}` : "editorial-cover"} data-has-art={hasArt}>
      {hasArt && id && <Graphic id={id} className="editorial-cover-art" sizes="100vw" preload />}
      <div className="container editorial-cover-copy">{children}</div>
    </div>
  );
}
