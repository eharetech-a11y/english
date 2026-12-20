import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "English Path – تعلّم الإنجليزية من A0 إلى B2",
    short_name: "English Path",
    description: "تعلّم الإنجليزية خطوة بخطوة من الصفر حتى B2، مع شرح بالعربية ودروس تعمل دون إنترنت.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    dir: "rtl",
    lang: "ar",
    orientation: "portrait",
    background_color: "#f6f7fb",
    theme_color: "#1e5bf1",
    categories: ["education"],
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
