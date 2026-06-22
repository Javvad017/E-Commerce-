"use client";

// ============================================================
// CategoryGrid — Shoppe-style editorial grid with overlaid text
// ============================================================

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const CATEGORIES = [
  {
    label: "Men",
    tag: "New Season",
    href: "/men",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&q=85",
    span: "col",
  },
  {
    label: "Women",
    tag: "Trending",
    href: "/women",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=85",
    span: "col",
  },
  {
    label: "Kids",
    tag: "New In",
    href: "/kids",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=85",
    span: "col",
  },
  {
    label: "Sale",
    tag: "Up to 60% Off",
    href: "/products?filter=sale",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=85",
    span: "col",
  },
];

export default function CategoryGrid() {
  return (
    <section className="py-14">
      <div className="container-app">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Discover</p>
            <h2 className="section-heading">Shop by Category</h2>
          </div>
          <Link
            href="/products"
            className="hidden md:flex items-center gap-1.5 text-[13px] font-semibold text-[#524F48] hover:text-[#1a1916] transition-colors group"
          >
            All Products
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Grid — 4 equal columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
            >
              <Link href={cat.href} className="block group relative overflow-hidden">
                <div
                  className="relative overflow-hidden"
                  style={{ aspectRatio: "3/4" }}
                >
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.05]"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  {/* Subtle gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  {/* Tag — top left */}
                  <div className="absolute top-3 left-3">
                    <span className="badge badge-new text-[9px]">{cat.tag}</span>
                  </div>

                  {/* Text — bottom left */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-white font-serif text-[22px] font-semibold leading-tight">
                      {cat.label}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2 text-white/70 text-[12px] font-medium group-hover:text-white transition-colors">
                      Shop now
                      <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
