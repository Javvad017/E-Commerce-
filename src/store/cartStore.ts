"use client";

// ============================================================
// Zustand Store — Cart
// ============================================================

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, CartSummary } from "@/types/cart";
import type { Product } from "@/types/product";
import toast from "react-hot-toast";

interface CartStore {
  items: CartItem[];
  couponCode: string;
  couponDiscount: number;

  // Actions
  addToCart: (product: Product, size: string, color: string, qty?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string, discount: number) => void;
  removeCoupon: () => void;
  getCartSummary: () => CartSummary;
  isInCart: (productId: string) => boolean;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: "",
      couponDiscount: 0,

      addToCart: (product, size, color, qty = 1) => {
        const existingIndex = get().items.findIndex(
          (item) =>
            item.product._id === product._id &&
            item.selectedSize === size &&
            item.selectedColor === color
        );

        if (existingIndex >= 0) {
          const items = [...get().items];
          items[existingIndex].quantity += qty;
          set({ items });
          toast.success("Quantity updated in cart");
        } else {
          const newItem: CartItem = {
            _id: `${product._id}-${size}-${color}-${Date.now()}`,
            product,
            quantity: qty,
            selectedSize: size,
            selectedColor: color,
          };
          set({ items: [...get().items, newItem] });
          toast.success("Added to cart!", { icon: "🛒" });
        }
      },

      removeFromCart: (itemId) => {
        set({ items: get().items.filter((item) => item._id !== itemId) });
        toast.success("Removed from cart");
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(itemId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item._id === itemId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => set({ items: [], couponCode: "", couponDiscount: 0 }),

      applyCoupon: (code, discount) => {
        set({ couponCode: code, couponDiscount: discount });
        toast.success(`Coupon "${code}" applied!`);
      },

      removeCoupon: () => {
        set({ couponCode: "", couponDiscount: 0 });
      },

      getCartSummary: (): CartSummary => {
        const { items, couponDiscount } = get();
        const subtotal = items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );
        const discount = items.reduce(
          (sum, item) =>
            sum + (item.product.price - item.product.discountPrice) * item.quantity,
          0
        );
        const priceAfterDiscount = subtotal - discount;
        const shippingCharge = priceAfterDiscount >= 499 ? 0 : 49;
        const total = priceAfterDiscount - couponDiscount + shippingCharge;

        return {
          subtotal,
          discount,
          couponDiscount,
          shippingCharge,
          total: Math.max(0, total),
          itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
          savings: discount + couponDiscount,
        };
      },

      isInCart: (productId) =>
        get().items.some((item) => item.product._id === productId),

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: "shoppe-cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
