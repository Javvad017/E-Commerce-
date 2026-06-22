"use client";

// ============================================================
// Page: Cart — Premium Editorial Shopping Cart
// ============================================================

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Percent, Tag, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, getCartSummary, couponCode, applyCoupon, removeCoupon } = useCartStore();
  const [promoInput, setPromoInput] = useState("");
  const summary = getCartSummary();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    if (code === "WELCOME20") {
      // 20% discount on cart items value (cap at ₹500)
      const discountVal = Math.min(Math.round((summary.subtotal - summary.discount) * 0.2), 500);
      applyCoupon(code, discountVal);
      setPromoInput("");
    } else if (code === "MEN30") {
      // 30% discount on cart items value (cap at ₹1000) for the new Men priority launch!
      const discountVal = Math.min(Math.round((summary.subtotal - summary.discount) * 0.3), 1000);
      applyCoupon(code, discountVal);
      setPromoInput("");
    } else {
      toast.error("Invalid coupon code. Try WELCOME20 or MEN30");
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center container-app py-16 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag size={36} className="text-gray-400" strokeWidth={1.5} />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1a1916] mb-3">
          Your Shopping Cart is Empty
        </h1>
        <p className="text-gray-500 max-w-md mb-8 text-[15px] leading-relaxed">
          Looks like you haven't added anything to your cart yet. Explore our premium Men's Edit and find your perfect fit.
        </p>
        <Link href="/men" className="btn btn-primary px-8 py-3.5 text-sm uppercase tracking-wider font-semibold">
          Shop Men's Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-10">
      <div className="container-app">
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#1a1916] mb-8">
          Shopping Cart
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const hasDiscount = item.product.discountPrice < item.product.price;
                return (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.25 }}
                    className="bg-white border border-[#F0EFED] rounded-2xl p-4 md:p-6 flex gap-4 md:gap-6 relative group"
                  >
                    {/* Image */}
                    <div className="relative w-20 h-28 md:w-24 md:h-32 bg-gray-50 rounded-xl overflow-hidden shrink-0">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover object-top"
                        sizes="100px"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <p className="text-[10px] font-semibold tracking-wider text-[#9E9C98] uppercase mb-0.5">
                              {item.product.brand}
                            </p>
                            <h3 className="text-sm md:text-base font-semibold text-[#1a1916] line-clamp-1 pr-6">
                              <Link href={`/products/${item.product.slug}`} className="hover:underline">
                                {item.product.name}
                              </Link>
                            </h3>
                          </div>
                          
                          {/* Remove button */}
                          <button
                            onClick={() => removeFromCart(item._id)}
                            className="text-gray-400 hover:text-red-600 transition-colors p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        {/* Size & Color */}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500 font-medium">
                          {item.selectedSize && (
                            <span className="flex items-center gap-1">
                              Size: <strong className="text-gray-700 font-semibold">{item.selectedSize}</strong>
                            </span>
                          )}
                          {item.selectedColor && (
                            <span className="flex items-center gap-1">
                              Color: <strong className="text-gray-700 font-semibold">{item.selectedColor}</strong>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quantity & Price */}
                      <div className="flex justify-between items-end mt-4">
                        {/* Quantity Counter */}
                        <div className="flex items-center border border-[#E2E1DF] rounded-lg bg-[#FAFAF8] overflow-hidden">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            className="p-1.5 md:p-2 hover:bg-gray-100 transition-colors text-gray-600"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-gray-800">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            className="p-1.5 md:p-2 hover:bg-gray-100 transition-colors text-gray-600"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <span className="text-sm md:text-base font-bold text-[#1a1916]">
                            {formatPrice(item.product.discountPrice * item.quantity)}
                          </span>
                          {hasDiscount && (
                            <p className="text-[11px] text-[#9E9C98] line-through">
                              {formatPrice(item.product.price * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-4 space-y-6">
            {/* Promo Code Card */}
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Tag size={16} className="text-brand-pink" />
                Apply Promo Code
              </h3>
              
              {couponCode ? (
                <div className="bg-pink-50 border border-pink-200 rounded-xl p-3 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Percent size={14} className="text-brand-pink" />
                    <div>
                      <p className="text-xs font-bold text-brand-pink">{couponCode}</p>
                      <p className="text-[10px] text-gray-500">Extra ₹{summary.couponDiscount} discount applied</p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-gray-400 hover:text-red-500 uppercase tracking-wider"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="WELCOME20 or MEN30"
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all uppercase placeholder:normal-case font-semibold text-gray-800"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-brand-charcoal hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
              
              <div className="mt-4 border-t border-[#F7F7F5] pt-3">
                <p className="text-[11px] text-[#9E9C98] font-medium leading-relaxed">
                  💡 Tip: Use <strong className="text-[#524F48]">MEN30</strong> for 30% off (up to ₹1000) on our newly launched Men's Collections!
                </p>
              </div>
            </div>

            {/* Price details */}
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-[#1a1916] mb-6">
                Order Summary
              </h3>

              <div className="space-y-3 pb-6 border-b border-[#F7F7F5] text-sm font-medium text-[#524F48]">
                <div className="flex justify-between">
                  <span>Cart Total ({summary.itemCount} items)</span>
                  <span className="text-[#1a1916]">{formatPrice(summary.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Product Discount</span>
                  <span className="text-green-600 font-semibold">- {formatPrice(summary.discount)}</span>
                </div>
                {summary.couponDiscount > 0 && (
                  <div className="flex justify-between">
                    <span>Coupon Discount ({couponCode})</span>
                    <span className="text-green-600 font-semibold">- {formatPrice(summary.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span>
                    {summary.shippingCharge === 0 ? (
                      <span className="text-green-600 font-semibold">FREE</span>
                    ) : (
                      formatPrice(summary.shippingCharge)
                    )}
                  </span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-end pt-5 pb-6">
                <div>
                  <p className="text-base font-bold text-[#1a1916]">Total Amount</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Inclusive of all taxes</p>
                </div>
                <span className="text-2xl font-bold text-[#1a1916] tracking-tight">
                  {formatPrice(summary.total)}
                </span>
              </div>

              {/* Savings callout */}
              {summary.savings > 0 && (
                <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                  <p className="text-xs font-semibold text-green-700">
                    🎉 You are saving {formatPrice(summary.savings)} on this order!
                  </p>
                </div>
              )}

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 py-4 bg-brand-charcoal hover:bg-black text-white rounded-xl text-sm font-semibold tracking-wider uppercase transition-colors shadow-lg shadow-black/5 group"
              >
                Proceed to Checkout
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Trust Badge */}
              <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-[#9E9C98] font-medium border-t border-[#F7F7F5] pt-4">
                <ShieldCheck size={14} className="text-[#9E9C98]" />
                100% Secure Checkout | Easy Returns
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
