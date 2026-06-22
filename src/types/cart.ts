// ============================================================
// TypeScript Types — Cart, Order
// ============================================================

import type { Product } from "./product";

export interface CartItem {
  _id: string;
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  savedForLater?: boolean;
}

export interface Cart {
  items: CartItem[];
  couponCode?: string;
  couponDiscount?: number;
}

export interface CartSummary {
  subtotal: number;
  discount: number;
  couponDiscount: number;
  shippingCharge: number;
  total: number;
  itemCount: number;
  savings: number;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "returned";

export interface OrderItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  price: number;
}

export interface Order {
  _id: string;
  orderId: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  address: {
    name: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  payment: {
    method: "upi" | "card" | "netbanking" | "cod" | "razorpay";
    status: "pending" | "paid" | "failed" | "refunded";
    transactionId?: string;
  };
  subtotal: number;
  discount: number;
  shippingCharge: number;
  total: number;
  couponCode?: string;
  estimatedDelivery: string;
  deliveredAt?: string;
  trackingId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  _id: string;
  product: Product;
  addedAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  expiresAt: string;
}
