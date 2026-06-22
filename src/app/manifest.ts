import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shoppe — India's Premier Clothing Destination",
    short_name: "Shoppe",
    description:
      "Shop the latest trends in men's, women's, and kids' clothing at Shoppe. Free shipping on orders above ₹499.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#FF3F6C",
    orientation: "portrait",
    scope: "/",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    categories: ["shopping", "lifestyle", "fashion"],
    screenshots: [],
  };
}
