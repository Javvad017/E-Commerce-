"use client";

// ============================================================
// ProductSection — Clean Shoppe-style with tab filters
// ============================================================

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ProductCard from "@/components/product/ProductCard";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

interface Tab {
  label: string;
  products: Product[];
}

interface ProductSectionProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
  viewAllLabel?: string;
  columns?: 2 | 3 | 4 | 5;
  tabs?: Tab[];
  bgColor?: string;
}

const SkeletonCard = () => (
  <div className="space-y-3">
    <div className="skeleton" style={{ aspectRatio: "3/4", width: "100%" }} />
    <div className="skeleton h-3 w-16" />
    <div className="skeleton h-4 w-full" />
    <div className="skeleton h-3 w-20" />
  </div>
);

const GRID_COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
};

export default function ProductSection({
  title,
  eyebrow,
  subtitle,
  products,
  viewAllHref = "/products",
  viewAllLabel = "View All",
  columns = 4,
  tabs,
  bgColor = "transparent",
}: ProductSectionProps) {
  const [activeTab, setActiveTab] = useState(0);

  const displayProducts = tabs ? tabs[activeTab]?.products : products;

  return (
    <section className="py-14" style={{ background: bgColor }}>
      <div className="container-app">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
            <h2 className="section-heading">{title}</h2>
            {subtitle && <p className="section-subheading">{subtitle}</p>}
          </div>
          <Link
            href={viewAllHref}
            className="flex items-center gap-1.5 text-[13px] font-semibold text-[#524F48] hover:text-[#1a1916] transition-colors group shrink-0"
          >
            {viewAllLabel}
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* ── Tabs (if provided) ── */}
        {tabs && (
          <div className="flex gap-1 mb-8 border-b border-[#F0EFED] overflow-x-auto scrollbar-hide">
            {tabs.map((tab, i) => (
              <button
                key={tab.label}
                onClick={() => setActiveTab(i)}
                className={cn(
                  "px-5 py-3 text-[13px] font-medium whitespace-nowrap border-b-2 transition-all -mb-px shrink-0",
                  activeTab === i
                    ? "border-[#1a1916] text-[#1a1916]"
                    : "border-transparent text-[#9E9C98] hover:text-[#524F48]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* ── Products Grid ── */}
        {/* Mobile: horizontal scroll */}
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 sm:hidden scrollbar-hide">
          {(displayProducts.length === 0
            ? Array.from({ length: 4 })
            : displayProducts.slice(0, 8)
          ).map((product, i) =>
            product ? (
              <div key={(product as Product)._id} className="min-w-[160px] max-w-[160px] shrink-0">
                <ProductCard product={product as Product} />
              </div>
            ) : (
              <div key={i} className="min-w-[160px] shrink-0"><SkeletonCard /></div>
            )
          )}
        </div>

        {/* Desktop: grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "hidden sm:grid gap-x-4 gap-y-8",
              GRID_COLS[columns]
            )}
          >
            {(displayProducts.length === 0
              ? Array.from({ length: columns })
              : displayProducts.slice(0, columns * 2)
            ).map((product, i) =>
              product ? (
                <ProductCard key={(product as Product)._id} product={product as Product} />
              ) : (
                <SkeletonCard key={i} />
              )
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── View All — Mobile ── */}
        <div className="sm:hidden mt-6 flex justify-center">
          <Link href={viewAllHref} className="btn btn-secondary text-[12px] px-8 py-3">
            {viewAllLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
