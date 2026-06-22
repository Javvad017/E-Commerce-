import type { Metadata } from "next";
import { KIDS_PRODUCTS } from "@/lib/mockData";
import ProductSection from "@/components/home/ProductSection";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kids' Fashion | Shoppe",
  description: "Shop kids' clothing — t-shirts, shorts, dresses, jeans, party wear and more.",
};

const SUB_CATEGORIES = [
  { label: "T-Shirts", href: "/products?category=kids&sub=t-shirts", emoji: "👕" },
  { label: "Shorts", href: "/products?category=kids&sub=shorts", emoji: "🩳" },
  { label: "Dresses", href: "/products?category=kids&sub=dresses", emoji: "👗" },
  { label: "Jeans", href: "/products?category=kids&sub=jeans", emoji: "👖" },
  { label: "Party Wear", href: "/products?category=kids&sub=party", emoji: "🎉" },
  { label: "Sleepwear", href: "/products?category=kids&sub=sleepwear", emoji: "🌙" },
  { label: "Uniforms", href: "/products?category=kids&sub=uniforms", emoji: "🎒" },
  { label: "Winter Wear", href: "/products?category=kids&sub=winter", emoji: "🧥" },
];

export default function KidsPage() {
  return (
    <div>
      <div className="relative h-64 md:h-96 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=1400&q=90"
          alt="Kids' Collection"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-orange-900/70 via-black/40 to-transparent" />
        <div className="relative z-10 h-full container-app flex items-center">
          <div>
            <h1 className="font-serif text-white text-4xl md:text-5xl font-bold mb-3">
              Kids&apos; World
            </h1>
            <p className="text-white/80 text-lg mb-6">Bright, bold & made to play in</p>
            <Link href="/products?category=kids" className="btn px-8 py-3 bg-orange-500 text-white hover:bg-orange-600">
              Shop All Kids&apos;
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
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-orange-50 transition-colors group"
            >
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl group-hover:bg-orange-100 transition-colors">
                {sub.emoji}
              </div>
              <span className="text-xs text-gray-600 text-center group-hover:text-orange-500 font-medium">
                {sub.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <ProductSection
        title="Kids' Bestsellers"
        subtitle="Parents' and kids' favourites"
        products={KIDS_PRODUCTS}
        viewAllHref="/products?category=kids"
        columns={4}
      />
    </div>
  );
}
