import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * Served at /manifest.webmanifest; makes the site installable as an app.
 *
 * Android builds the launch screen from this: the 512 px icon (the logo) on
 * `background_color`, with `name` underneath. iOS ignores it and uses the
 * startup images in layout.tsx instead. The icons and launch images are made
 * from the logo by scripts/make-icons.mjs.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: site.backgroundColor,
    theme_color: site.themeColor,
    categories: ["education", "games", "kids"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
