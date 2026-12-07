import type { MetadataRoute } from "next";
import { graphics, graphicSrc } from "@/lib/graphics";

export default function manifest(): MetadataRoute.Manifest {
  const icons = (["icon-192", "icon-512"] as const).flatMap((id) => {
    const src = graphicSrc(id);
    const { width, height } = graphics[id];
    return src ? [{ src, sizes: `${width}x${height}`, type: "image/png" }] : [];
  });

  return {
    name: "POPDROPS",
    short_name: "POPDROPS",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    icons,
  };
}
