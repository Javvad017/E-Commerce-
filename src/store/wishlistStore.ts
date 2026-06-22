"use client";

// ============================================================
// Zustand Store — Wishlist
// ============================================================

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "@/types/product";
import toast from "react-hot-toast";

interface WishlistStore {
  items: Product[];
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      toggleWishlist: (product) => {
        const isAlreadyWishlisted = get().isWishlisted(product._id);
        if (isAlreadyWishlisted) {
          set({ items: get().items.filter((item) => item._id !== product._id) });
          toast.success("Removed from wishlist");
        } else {
          set({ items: [...get().items, product] });
          toast.success("Added to wishlist!", { icon: "❤️" });
        }
      },

      isWishlisted: (productId) =>
        get().items.some((item) => item._id === productId),

      removeFromWishlist: (productId) => {
        set({ items: get().items.filter((item) => item._id !== productId) });
      },

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "shoppe-wishlist",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
