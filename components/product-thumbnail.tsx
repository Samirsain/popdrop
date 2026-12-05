"use client";

import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";

export function ProductThumbnail({ src, ...props }: Omit<ImageProps, "alt" | "onError" | "src"> & { src: string }) {
  return (
    <span className="product-thumbnail">
      <Image {...props} key={src} src={src} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
      <span className="product-photo-fallback" aria-hidden="true"><ImageOff size={22} /></span>
    </span>
  );
}
