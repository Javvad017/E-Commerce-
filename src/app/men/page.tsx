// ============================================================
// Category Pages — Men, Women, Kids
// Uses route group (categories) — all share same structure
// ============================================================

import type { Metadata } from "next";
import { MENS_PRODUCTS } from "@/lib/mockData";
import ProductSection from "@/components/home/ProductSection";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Men's Fashion | Shoppe",
  description:
    "Shop the latest men's clothing — shirts, jeans, t-shirts, formal wear, casual wear and more at Shoppe.",
};

const HERO = {
  title: "Men's Collection",
  subtitle: "From boardroom to beach — dress for every moment",
  image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=1400&q=90",
};

const SUB_CATEGORIES = [
  { label: "T-Shirts", href: "/products?category=men&sub=t-shirts", emoji: "👕" },
  { label: "Shirts", href: "/products?category=men&sub=shirts", emoji: "👔" },
  { label: "Jeans", href: "/products?category=men&sub=jeans", emoji: "👖" },
  { label: "Trousers", href: "/products?category=men&sub=trousers", emoji: "🩲" },
  { label: "Hoodies", href: "/products?category=men&sub=hoodies", emoji: "🧥" },
  { label: "Jackets", href: "/products?category=men&sub=jackets", emoji: "🧣" },
  { label: "Suits", href: "/products?category=men&sub=suits", emoji: "🤵" },
  { label: "Ethnic", href: "/products?category=men&sub=ethnic", emoji: "🪭" },
];

import Link from "next/link";

export default function MenPage() {
  return (
    <div>
      {/* Hero */}
      <div className="relative h-64 md:h-96 overflow-hidden">
        <Image
          src={HERO.image}
          alt={HERO.title}
          fill
          className="object-cover object-top"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 h-full container-app flex items-center">
          <div>
            <h1 className="font-serif text-white text-4xl md:text-5xl font-bold mb-3">
              {HERO.title}
            </h1>
            <p className="text-white/80 text-lg mb-6">{HERO.subtitle}</p>
            <Link href="/products?category=men" className="btn btn-primary px-8 py-3">
              Shop All Men&apos;s
            </Link>
          </div>
        </div>
      </div>

      {/* Sub-categories */}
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

      {/* Products */}
      <ProductSection
        title="Men's Bestsellers"
        subtitle="Most loved by our customers"
        products={MENS_PRODUCTS}
        viewAllHref="/products?category=men"
        columns={4}
      />
    </div>
  );
}
