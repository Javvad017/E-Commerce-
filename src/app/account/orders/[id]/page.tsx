"use client";

// ============================================================
// Page: Order Details & Real-Time Shipment Tracking Timeline
// ============================================================

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, MapPin, CreditCard, Clock, Truck, ShieldCheck, CheckCircle2, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { orderService } from "@/services/orderService";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types/order";
import toast from "react-hot-toast";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error("Please sign in to view your order details");
      router.push(`/auth/login?redirect=/account/orders/${id}`);
    }
  }, [isAuthenticated, authLoading, router, id]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrderDetails();
    }
  }, [isAuthenticated, id]);

  const fetchOrderDetails = async () => {
    try {
      const data = await orderService.getOrderById(id);
      setOrder(data);
    } catch (err) {
      console.error("Failed to load order details", err);
      toast.error("Error loading order details");
    } finally {
      setLoading(false);
    }
  };

  // Helper to map order status to timeline steps
  const getTimelineSteps = () => {
    if (!order) return [];
    
    const isCancelled = order.orderStatus === "cancelled";
    
    if (isCancelled) {
      return [
        { label: "Ordered", desc: "Order was received", completed: true, active: false },
        { label: "Cancelled", desc: "Order has been cancelled", completed: true, active: true, error: true }
      ];
    }

    const s = order.orderStatus;
    const isPaid = order.isPaid;
    
    return [
      {
        label: "Placed",
        desc: "We received your order",
        completed: true,
        active: s === "pending" && !isPaid
      },
      {
        label: "Confirmed / Paid",
        desc: isPaid ? "Payment verified successfully" : "Awaiting payment/confirmation",
        completed: s === "processing" || s === "shipped" || s === "delivered" || isPaid,
        active: s === "processing"
      },
      {
        label: "Shipped",
        desc: s === "shipped" ? "Package is in transit" : "In sorting facility",
        completed: s === "shipped" || s === "delivered",
        active: s === "shipped"
      },
      {
        label: "Delivered",
        desc: s === "delivered" ? "Package delivered to your door" : "Arriving soon",
        completed: s === "delivered",
        active: s === "delivered"
      }
    ];
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center container-app py-16">
        <div className="skeleton w-12 h-12 rounded-full mb-4" />
        <div className="skeleton h-6 w-48 mb-2" />
        <div className="skeleton h-4 w-64" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center container-app py-16 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 text-2xl font-bold">
          !
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1a1916] mb-3">Order Not Found</h1>
        <p className="text-gray-500 mb-8 max-w-sm">We couldn't retrieve details for order #{id}.</p>
        <Link href="/account/orders" className="btn btn-primary px-8 py-3.5 text-sm uppercase font-semibold">
          Back to Orders
        </Link>
      </div>
    );
  }

  const steps = getTimelineSteps();
  const orderDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-10">
      <div className="container-app max-w-4xl">
        {/* Back Link */}
        <Link href="/account/orders" className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-800 uppercase tracking-wider mb-6 transition-colors">
          <ArrowLeft size={14} /> Back to Orders
        </Link>

        {/* Header Summary */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white border border-[#F0EFED] rounded-2xl p-6 shadow-sm">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order Logs Details</span>
            <h1 className="font-serif text-2xl font-semibold text-[#1a1916] mt-1 pr-6 truncate select-all">
              #{order._id}
            </h1>
            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
              <Calendar size={13} /> Placed on {orderDate}
            </p>
          </div>
          <div className="shrink-0 text-right md:text-right">
            <span className="text-xs font-semibold text-gray-400 block mb-1">Total Payable</span>
            <span className="text-2xl font-bold text-[#1a1916] tracking-tight">
              {formatPrice(order.totalPrice)}
            </span>
          </div>
        </div>

        {/* Real-time Tracking Timeline */}
        <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8 mb-6 shadow-sm">
          <h3 className="font-serif text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Truck size={18} className="text-brand-pink" /> Shipment Tracking
          </h3>

          {/* Timeline Visual */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {steps.map((step, idx) => (
              <div key={idx} className="flex md:flex-col gap-4 items-start relative z-10">
                {/* Visual Circle Indicator */}
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    step.error
                      ? "bg-red-500 text-white"
                      : step.active
                      ? "bg-brand-pink text-white ring-4 ring-pink-100"
                      : step.completed
                      ? "bg-green-500 text-white"
                      : "bg-gray-150 text-gray-400"
                  }`}>
                    {step.error ? "×" : step.completed ? <CheckCircle2 size={16} /> : idx + 1}
                  </div>
                  
                  {/* Connecting Line (Mobile vertical connecting lines) */}
                  {idx < steps.length - 1 && (
                    <div className={`w-0.5 h-12 md:hidden mt-2 ${
                      step.completed && steps[idx + 1].completed ? "bg-green-500" : "bg-gray-200"
                    }`} />
                  )}
                </div>

                {/* Step Metadata info */}
                <div>
                  <h4 className={`text-sm font-bold ${
                    step.error ? "text-red-500" : step.active ? "text-brand-pink" : step.completed ? "text-gray-800" : "text-gray-400"
                  }`}>
                    {step.label}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed max-w-[170px]">{step.desc}</p>
                </div>
              </div>
            ))}

            {/* Desktop horizontal connecting bar */}
            <div className="hidden md:block absolute left-4 right-4 top-4 h-0.5 bg-gray-150 -z-0">
              <div
                className="h-full bg-green-500 transition-all duration-500"
                style={{
                  width: `${
                    order.orderStatus === "cancelled"
                      ? 100
                      : order.orderStatus === "delivered"
                      ? 100
                      : order.orderStatus === "shipped"
                      ? 66
                      : order.isPaid || order.orderStatus === "processing"
                      ? 33
                      : 0
                  }%`
                }}
              />
            </div>
          </div>
        </div>

        {/* Invoice breakdown + Info details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Items log */}
          <div className="md:col-span-2 bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="font-serif text-lg font-bold text-gray-800 mb-6">Items Summary</h3>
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
                    <h4 className="text-xs md:text-sm font-semibold text-gray-800 truncate">{item.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs md:text-sm font-bold text-gray-800 pr-1">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-5 mt-5 space-y-2.5 text-xs font-semibold text-gray-500">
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
                <span>Total Amount</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </div>

          {/* Delivery & Payment details sidebar */}
          <div className="space-y-6">
            {/* Delivery address details */}
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <MapPin size={14} className="text-gray-400" /> Delivery Address
              </h4>
              <div className="text-xs font-semibold text-gray-700">
                <p className="font-bold text-sm text-gray-800">{order.shippingAddress.name}</p>
                <p className="mt-1.5 leading-relaxed font-medium text-gray-500">
                  {order.shippingAddress.addressLine1}, {order.shippingAddress.addressLine2 && `${order.shippingAddress.addressLine2}, `}
                  {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                </p>
                <p className="mt-2 text-gray-500">Phone: {order.shippingAddress.phone}</p>
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <CreditCard size={14} className="text-gray-400" /> Payment Summary
              </h4>
              <div className="text-xs text-gray-600 font-semibold space-y-1.5">
                <div className="flex justify-between">
                  <span>Method:</span>
                  <span className="text-gray-800 font-bold">{order.paymentMethod === "COD" ? "Cash on Delivery" : "Online"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className={`font-bold ${order.isPaid ? "text-green-600" : "text-yellow-600"}`}>
                    {order.isPaid ? "Paid" : "Pending Payment"}
                  </span>
                </div>
                {order.paidAt && (
                  <div className="flex justify-between text-[11px] text-gray-400 pt-1 border-t border-gray-100">
                    <span>Paid Date:</span>
                    <span>{new Date(order.paidAt).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Support Callout */}
            <div className="bg-[#FAFAF8] border border-dashed border-gray-200 rounded-2xl p-4 text-center text-xs text-gray-500">
              <ShieldCheck size={20} className="text-green-600 mx-auto mb-1.5" />
              <p className="font-bold text-gray-700">Need Help?</p>
              <p className="mt-1 leading-relaxed">Reach our helpdesk referencing Order ID for returns or modifications.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
