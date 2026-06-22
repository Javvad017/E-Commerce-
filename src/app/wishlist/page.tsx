"use client";

// ============================================================
// Page: Wishlist — Saved items list
// ============================================================

import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { useWishlistStore } from "@/store/wishlistStore";
import { motion } from "framer-motion";

export default function WishlistPage() {
  const { items } = useWishlistStore();

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center container-app py-16 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <Heart size={36} className="text-gray-300" strokeWidth={1.5} />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1a1916] mb-3">
          Your Wishlist is Empty
        </h1>
        <p className="text-gray-500 max-w-md mb-8 text-[15px] leading-relaxed">
          Start saving your favorite items from our curated collections to view them here later.
        </p>
        <Link href="/men" className="btn btn-primary px-8 py-3.5 text-sm uppercase tracking-wider font-semibold">
          Explore Men's Edit
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-10">
      <div className="container-app">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#1a1916]">
              My Wishlist
            </h1>
            <p className="text-sm text-gray-500 mt-1.5">
              You have {items.length} {items.length === 1 ? "item" : "items"} saved
            </p>
          </div>
          <Link
            href="/men"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#524F48] hover:text-[#1a1916] transition-colors group"
          >
            Continue Shopping
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
