"use client";

// ============================================================
// ProductCard — Shoppe-style: clean, white, editorial
// ============================================================

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import RatingStars from "./RatingStars";
import { formatPrice, cn } from "@/lib/utils";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const { addToCart } = useCartStore();
  const wishlisted = isWishlisted(product._id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, product.sizes[0], product.colors[0], 1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const hasDiscount = product.discountPrice < product.price;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={cn("group relative bg-white", className)}
      onMouseEnter={() => {
        setHovered(true);
        if (product.images.length > 1) setImgIdx(1);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setImgIdx(0);
      }}
    >
      <Link href={`/products/${product.slug}`}>
        {/* ── Image Container ── */}
        <div
          className="relative overflow-hidden bg-[#F7F7F5]"
          style={{ aspectRatio: "3/4" }}
        >
          <Image
            src={product.images[imgIdx] || product.images[0]}
            alt={product.name}
            fill
            className="product-image object-cover object-top"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
          />

          {/* ── Badges ── */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {product.isNew && (
              <span className="badge badge-new">New</span>
            )}
            {product.isBestseller && !product.isNew && (
              <span className="badge badge-gold">Best Seller</span>
            )}
            {hasDiscount && product.discountPercentage >= 30 && (
              <span className="badge badge-sale">-{product.discountPercentage}%</span>
            )}
          </div>

          {/* ── Wishlist ── */}
          <button
            onClick={handleWishlist}
            className={cn(
              "absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center transition-all duration-200",
              "opacity-0 group-hover:opacity-100",
              wishlisted && "opacity-100"
            )}
            aria-label="Wishlist"
          >
            <Heart
              size={15}
              strokeWidth={1.5}
              className={cn(
                wishlisted
                  ? "fill-[#C0392B] text-[#C0392B]"
                  : "text-[#524F48]"
              )}
            />
          </button>

          {/* ── Quick View (on hover) ── */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.18 }}
                className="absolute bottom-0 left-0 right-0 z-10 p-3 flex gap-2"
              >
                <button
                  onClick={handleQuickAdd}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1a1916] text-white text-[11px] font-semibold tracking-widest uppercase hover:bg-black transition-colors"
                >
                  <ShoppingBag size={13} strokeWidth={1.5} />
                  Quick Add
                </button>
                <Link
                  href={`/products/${product.slug}`}
                  className="flex items-center justify-center w-10 bg-white border border-[#E2E1DF] text-[#524F48] hover:border-[#1a1916] hover:text-[#1a1916] transition-colors"
                  aria-label="View product"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Eye size={15} strokeWidth={1.5} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Image indicator dots */}
          {product.images.length > 1 && hovered && (
            <div className="absolute bottom-14 left-0 right-0 flex justify-center gap-1 z-10">
              {product.images.slice(0, 4).map((_, i) => (
                <button
                  key={i}
                  onMouseEnter={() => setImgIdx(i)}
                  className={cn(
                    "h-1 rounded-full transition-all",
                    i === imgIdx ? "bg-white w-4" : "bg-white/50 w-1"
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Product Info ── */}
        <div className="pt-3 pb-4 px-0.5">
          {/* Brand */}
          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#9E9C98] mb-1">
            {product.brand}
          </p>

          {/* Name */}
          <h3 className="text-[13px] font-medium text-[#1a1916] line-clamp-1 leading-snug mb-1.5">
            {product.name}
          </h3>

          {/* Rating */}
          {product.reviewsCount > 0 && (
            <RatingStars
              rating={product.ratings}
              count={product.reviewsCount}
              size="sm"
              className="mb-2"
            />
          )}

          {/* Price */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[14px] font-semibold text-[#1a1916]">
              {formatPrice(product.discountPrice)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-[12px] text-[#9E9C98] line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-[11px] font-semibold text-[#C0392B]">
                  {product.discountPercentage}% off
                </span>
              </>
            )}
          </div>

          {/* Color dots */}
          {product.colors.length > 1 && (
            <div className="flex gap-1 mt-2">
              {product.colors.slice(0, 5).map((c) => (
                <div
                  key={c}
                  className="w-3 h-3 rounded-full border border-[#E2E1DF]"
                  style={{
                    background: c === "White" ? "#fff" : c === "Black" ? "#000" :
                      c === "Navy" ? "#1E3A5F" : c === "Grey" || c === "Gray" ? "#9E9C98" :
                      c === "Pink" ? "#F9A8D4" : c === "Red" ? "#C0392B" :
                      c === "Blue" ? "#3B82F6" : c === "Green" ? "#22C55E" :
                      c === "Khaki" ? "#C3B091" : "#C9C8C5",
                  }}
                  title={c}
                />
              ))}
              {product.colors.length > 5 && (
                <span className="text-[10px] text-[#9E9C98]">+{product.colors.length - 5}</span>
              )}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
