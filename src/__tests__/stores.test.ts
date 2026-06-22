// ============================================================
// Integration Tests — Zustand Store Behavior
// Mapped to actual store APIs (addToCart, removeFromCart, etc.)
// ============================================================

import { act } from "react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import type { Product } from "@/types/product";

// Mock product fixture
const mockProduct: Product = {
  _id: "test-product-001",
  name: "Test Classic Tee",
  slug: "test-classic-tee",
  brand: "TestBrand",
  description: "A comfortable cotton t-shirt for testing.",
  category: "men",
  subCategory: "t-shirts",
  price: 999,
  discountPrice: 799,
  discountPercentage: 20,
  images: ["https://images.unsplash.com/photo-test"],
  sizes: ["S", "M", "L", "XL"],
  colors: ["Black", "White"],
  stock: 50,
  ratings: 4.3,
  reviewsCount: 12,
  tags: ["cotton", "casual"],
  isFeatured: false,
  isNew: true,
  isBestseller: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ── Cart Store Tests ──────────────────────────────────────────

describe("CartStore", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], couponCode: "", couponDiscount: 0 });
  });

  it("starts with an empty cart", () => {
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(0);
  });

  it("adds an item to the cart", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
    });
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].product._id).toBe("test-product-001");
    expect(items[0].selectedSize).toBe("M");
    expect(items[0].selectedColor).toBe("Black");
    expect(items[0].quantity).toBe(1);
  });

  it("increments quantity when same product/size/color added again", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
    });
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it("adds a separate line item for a different size", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
      useCartStore.getState().addToCart(mockProduct, "L", "Black");
    });
    const { items } = useCartStore.getState();
    expect(items).toHaveLength(2);
  });

  it("removes an item from the cart by _id", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
    });
    const itemId = useCartStore.getState().items[0]._id;
    act(() => {
      useCartStore.getState().removeFromCart(itemId);
    });
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("calculates correct total via getCartSummary", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
      useCartStore.getState().addToCart(mockProduct, "L", "White");
    });
    const summary = useCartStore.getState().getCartSummary();
    // 2 items × 999 subtotal
    expect(summary.subtotal).toBe(999 * 2);
    // Discount = (999 - 799) * 2 = 400
    expect(summary.discount).toBe(400);
  });

  it("correctly counts total quantity with getItemCount", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
      useCartStore.getState().addToCart(mockProduct, "M", "Black"); // qty → 2
      useCartStore.getState().addToCart(mockProduct, "L", "White"); // separate
    });
    const count = useCartStore.getState().getItemCount();
    expect(count).toBe(3); // 2 + 1
  });

  it("clears all items and resets coupon", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
      useCartStore.getState().applyCoupon("SAVE10", 100);
      useCartStore.getState().clearCart();
    });
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().couponCode).toBe("");
    expect(useCartStore.getState().couponDiscount).toBe(0);
  });

  it("returns free shipping when cart total >= 499", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black"); // 799 after discount
    });
    const summary = useCartStore.getState().getCartSummary();
    expect(summary.shippingCharge).toBe(0);
  });

  it("detects if a product is in the cart with isInCart", () => {
    act(() => {
      useCartStore.getState().addToCart(mockProduct, "M", "Black");
    });
    expect(useCartStore.getState().isInCart("test-product-001")).toBe(true);
    expect(useCartStore.getState().isInCart("unknown-id")).toBe(false);
  });
});

// ── Wishlist Store Tests ──────────────────────────────────────

describe("WishlistStore", () => {
  beforeEach(() => {
    useWishlistStore.setState({ items: [] });
  });

  it("starts with an empty wishlist", () => {
    expect(useWishlistStore.getState().items).toHaveLength(0);
  });

  it("adds a product via toggleWishlist", () => {
    act(() => {
      useWishlistStore.getState().toggleWishlist(mockProduct);
    });
    expect(useWishlistStore.getState().items).toHaveLength(1);
  });

  it("removes a product when toggled twice (deduplication)", () => {
    act(() => {
      useWishlistStore.getState().toggleWishlist(mockProduct);
      useWishlistStore.getState().toggleWishlist(mockProduct);
    });
    expect(useWishlistStore.getState().items).toHaveLength(0);
  });

  it("detects if a product is wishlisted with isWishlisted", () => {
    act(() => {
      useWishlistStore.getState().toggleWishlist(mockProduct);
    });
    expect(useWishlistStore.getState().isWishlisted("test-product-001")).toBe(true);
    expect(useWishlistStore.getState().isWishlisted("other-id")).toBe(false);
  });

  it("removes a product directly with removeFromWishlist", () => {
    act(() => {
      useWishlistStore.getState().toggleWishlist(mockProduct);
      useWishlistStore.getState().removeFromWishlist("test-product-001");
    });
    expect(useWishlistStore.getState().items).toHaveLength(0);
  });

  it("clears the entire wishlist", () => {
    const extra: Product = { ...mockProduct, _id: "test-product-002", slug: "test-product-002", isNew: false, isBestseller: true };
    act(() => {
      useWishlistStore.getState().toggleWishlist(mockProduct);
      useWishlistStore.getState().toggleWishlist(extra);
      useWishlistStore.getState().clearWishlist();
    });
    expect(useWishlistStore.getState().items).toHaveLength(0);
  });
});
