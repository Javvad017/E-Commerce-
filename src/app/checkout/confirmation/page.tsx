"use client";

// ============================================================
// Page: Order Confirmation — Purchase success details
// ============================================================

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Check, Calendar, MapPin, CreditCard, ChevronRight, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { orderService } from "@/services/orderService";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types/order";

export default function ConfirmationPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setError("No order ID was found");
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrderById(orderId);
        setOrder(data);
      } catch (err: any) {
        setError("Failed to fetch order details. Please check My Orders page.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // Compute estimated delivery date (4 days from now)
  const getDeliveryEstimate = () => {
    if (!order) return "";
    const date = new Date(order.createdAt);
    date.setDate(date.getDate() + 4);
    return date.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center container-app py-16">
        <div className="skeleton w-16 h-16 rounded-full mb-6" />
        <div className="skeleton h-8 w-48 mb-3" />
        <div className="skeleton h-4 w-64 mb-8" />
        <div className="skeleton h-32 w-full max-w-lg rounded-2xl" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center container-app py-16 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 text-2xl font-bold">
          !
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1a1916] mb-3">Something Went Wrong</h1>
        <p className="text-gray-500 mb-8 max-w-sm">{error || "Could not retrieve order information."}</p>
        <Link href="/men" className="btn btn-primary px-8 py-3.5 text-sm uppercase font-semibold">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-12">
      <div className="container-app max-w-3xl">
        {/* Success Banner */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 10 }}
            className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/20"
          >
            <Check size={36} strokeWidth={2.5} />
          </motion.div>
          
          <p className="text-brand-pink text-xs font-bold uppercase tracking-widest mb-2">
            Thank you for shopping with us!
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#1a1916] mb-3">
            Your Order is Confirmed
          </h1>
          <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
            We've received your order and we are preparing it for delivery. A confirmation has been sent to your email.
          </p>
        </div>

        {/* Order Details Grid */}
        <div className="space-y-6">
          {/* Summary Details */}
          <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order ID</p>
                <p className="text-sm font-semibold text-gray-800 mt-1 select-all">{order._id}</p>
              </div>
              <div className="flex gap-3">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-500 shrink-0">
                  <Calendar size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estimated Delivery</p>
                  <p className="text-sm font-semibold text-gray-800 mt-1">{getDeliveryEstimate()}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-gray-100 md:border-t-0 md:border-l md:pl-6 pt-4 md:pt-0">
              <div className="flex gap-3">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-500 shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Shipping To</p>
                  <p className="text-sm font-semibold text-gray-800 mt-1">{order.shippingAddress.name}</p>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {order.shippingAddress.addressLine1}, {order.shippingAddress.addressLine2 && `${order.shippingAddress.addressLine2}, `}
                    {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="p-2 bg-gray-50 rounded-xl text-gray-500 shrink-0">
                  <CreditCard size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Payment Method</p>
                  <p className="text-sm font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
                    {order.paymentMethod === "COD" ? "Cash on Delivery" : "Online Payment"}
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      order.isPaid ? "bg-green-50 text-green-600 border border-green-200" : "bg-yellow-50 text-yellow-600 border border-yellow-200"
                    }`}>
                      {order.isPaid ? "Paid" : "Pending Payment"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Items Purchased */}
          <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8">
            <h3 className="font-serif text-lg font-bold text-gray-800 mb-6">Items Ordered</h3>
            <div className="divide-y divide-gray-100">
              {order.orderItems.map((item) => (
                <div key={item.product} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-center">
                  <div className="relative w-16 h-20 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover object-top"
                      sizes="60px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-800 truncate">{item.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-gray-800 pr-1">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total summary */}
            <div className="border-t border-gray-100 pt-5 mt-5 space-y-2 text-xs font-semibold text-gray-500">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="text-gray-800">{formatPrice(order.itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping & Delivery</span>
                <span className="text-gray-800">
                  {order.shippingPrice === 0 ? "FREE" : formatPrice(order.shippingPrice)}
                </span>
              </div>
              <div className="border-t border-gray-100 pt-3 mt-3 flex justify-between text-base font-bold text-[#1a1916]">
                <span>Total Amount Paid</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </div>

          {/* Checkout CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/men"
              className="flex-1 flex items-center justify-center gap-2 py-4 bg-white border border-[#E2E1DF] hover:border-[#1a1916] text-[#524F48] hover:text-[#1a1916] rounded-xl text-sm font-semibold tracking-wider uppercase transition-colors"
            >
              <ShoppingBag size={15} /> Continue Shopping
            </Link>
            <Link
              href="/account/orders"
              className="flex-1 flex items-center justify-center gap-2 py-4 bg-brand-charcoal hover:bg-black text-white rounded-xl text-sm font-semibold tracking-wider uppercase transition-colors group shadow-lg shadow-black/5"
            >
              Go to My Orders
              <ChevronRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
