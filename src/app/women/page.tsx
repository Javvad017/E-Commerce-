import type { Metadata } from "next";
import { WOMENS_PRODUCTS } from "@/lib/mockData";
import ProductSection from "@/components/home/ProductSection";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Women's Fashion | Shoppe",
  description: "Shop the latest women's clothing — dresses, tops, jeans, sarees, kurtis and more.",
};

const SUB_CATEGORIES = [
  { label: "Tops", href: "/products?category=women&sub=tops", emoji: "👚" },
  { label: "Dresses", href: "/products?category=women&sub=dresses", emoji: "👗" },
  { label: "Jeans", href: "/products?category=women&sub=jeans", emoji: "👖" },
  { label: "Skirts", href: "/products?category=women&sub=skirts", emoji: "🩱" },
  { label: "Sarees", href: "/products?category=women&sub=sarees", emoji: "🥻" },
  { label: "Kurtis", href: "/products?category=women&sub=kurtis", emoji: "🪭" },
  { label: "Blazers", href: "/products?category=women&sub=blazers", emoji: "🧥" },
  { label: "Activewear", href: "/products?category=women&sub=activewear", emoji: "🏋️" },
];

export default function WomenPage() {
  return (
    <div>
      <div className="relative h-64 md:h-96 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1400&q=90"
          alt="Women's Collection"
          fill
          className="object-cover object-top"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-pink-900/70 via-black/40 to-transparent" />
        <div className="relative z-10 h-full container-app flex items-center">
          <div>
            <h1 className="font-serif text-white text-4xl md:text-5xl font-bold mb-3">
              Women&apos;s Collection
            </h1>
            <p className="text-white/80 text-lg mb-6">Bold, beautiful, unapologetically you</p>
            <Link href="/products?category=women" className="btn btn-primary px-8 py-3">
              Shop All Women&apos;s
            </Link>
          </div>
        </div>
      </div>

      <div className="container-app py-8">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {SUB_CATEGORIES.map((sub) => (
            <Link
              key={sub.label}
              href={sub.href}
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-pink-50 transition-colors group"
            >
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl group-hover:bg-pink-100 transition-colors">
                {sub.emoji}
              </div>
              <span className="text-xs text-gray-600 text-center group-hover:text-brand-pink font-medium">
                {sub.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <ProductSection
        title="Women's Bestsellers"
        subtitle="Top picks from our style community"
        products={WOMENS_PRODUCTS}
        viewAllHref="/products?category=women"
        columns={4}
      />
    </div>
  );
}
