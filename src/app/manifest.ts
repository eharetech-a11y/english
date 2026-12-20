import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "English Path · A0 to B2",
    short_name: "English Path",
    description: "A step-by-step English course from A0 to B2. Works offline.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    dir: "auto",
    lang: "en",
    orientation: "portrait",
    background_color: "#f4f4fb",
    theme_color: "#4f6bed",
    categories: ["education"],
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
