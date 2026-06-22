"use client";

// ============================================================
// Page: Order History List
// ============================================================

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Package, Calendar, Truck, AlertCircle, ChevronRight, ShoppingBag } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { orderService } from "@/services/orderService";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types/order";
import toast from "react-hot-toast";

export default function OrderHistoryPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error("Please sign in to view your orders");
      router.push("/auth/login?redirect=/account/orders");
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    try {
      const data = await orderService.getMyOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to load orders", err);
      toast.error("Error loading order logs");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status: Order["orderStatus"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-50 text-yellow-600 border border-yellow-200";
      case "processing":
        return "bg-blue-50 text-blue-600 border border-blue-200";
      case "shipped":
        return "bg-indigo-50 text-indigo-600 border border-indigo-200";
      case "delivered":
        return "bg-green-50 text-green-600 border border-green-200";
      case "cancelled":
        return "bg-red-50 text-red-600 border border-red-200";
      default:
        return "bg-gray-50 text-gray-600 border border-gray-200";
    }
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

  if (orders.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center container-app py-16 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <Package size={36} className="text-gray-400" strokeWidth={1.5} />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1a1916] mb-3">No Orders Placed Yet</h1>
        <p className="text-gray-500 max-w-sm mb-8 text-[15px] leading-relaxed">
          You haven't ordered anything yet. Browse our premium collections and place your first order.
        </p>
        <Link href="/men" className="btn btn-primary px-8 py-3.5 text-sm uppercase tracking-wider font-semibold">
          Shop Men's Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-10">
      <div className="container-app max-w-4xl">
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#1a1916] mb-8">My Orders</h1>

        <div className="space-y-6">
          {orders.map((order) => {
            const itemCount = order.orderItems.reduce((acc, item) => acc + item.quantity, 0);
            const orderDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
              year: "numeric",
              month: "long",
              day: "numeric",
            });

            return (
              <div
                key={order._id}
                className="bg-white border border-[#F0EFED] rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Order Summary Header */}
                <div className="bg-gray-50/50 border-b border-[#F7F7F5] px-6 py-4 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex gap-x-8 gap-y-2 flex-wrap text-xs text-gray-500 font-semibold">
                    <div>
                      <p className="uppercase tracking-wider text-[10px] text-gray-400">Order Placed</p>
                      <p className="text-gray-700 mt-0.5 flex items-center gap-1.5">
                        <Calendar size={13} /> {orderDate}
                      </p>
                    </div>
                    <div>
                      <p className="uppercase tracking-wider text-[10px] text-gray-400">Total Amount</p>
                      <p className="text-gray-800 font-bold mt-0.5">{formatPrice(order.totalPrice)}</p>
                    </div>
                    <div>
                      <p className="uppercase tracking-wider text-[10px] text-gray-400">Ship To</p>
                      <p className="text-gray-700 mt-0.5">{order.shippingAddress.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getStatusBadgeClass(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                    <Link
                      href={`/account/orders/${order._id}`}
                      className="text-xs font-bold text-brand-pink hover:text-[#E02F5B] uppercase tracking-wider flex items-center gap-0.5 transition-colors pr-1"
                    >
                      Details <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>

                {/* Items list */}
                <div className="p-6 divide-y divide-gray-150">
                  {order.orderItems.map((item) => (
                    <div key={item.product} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-center">
                      {/* Product Thumbnail */}
                      <div className="relative w-12 h-16 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover object-top"
                          sizes="50px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs md:text-sm font-semibold text-gray-800 truncate">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-1">
                          Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs md:text-sm font-bold text-gray-800">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Tracking/Actions footer */}
                <div className="border-t border-[#F7F7F5] px-6 py-4 bg-gray-50/20 flex flex-wrap justify-between items-center gap-3">
                  <div className="text-xs text-gray-500 font-medium flex items-center gap-1.5">
                    <Truck size={14} className="text-gray-400" />
                    {order.orderStatus === "delivered" ? (
                      <span className="text-green-600 font-semibold">Delivered on {new Date(order.updatedAt).toLocaleDateString()}</span>
                    ) : order.orderStatus === "cancelled" ? (
                      <span className="text-red-500 flex items-center gap-1"><AlertCircle size={12} /> Order Cancelled</span>
                    ) : (
                      <span>Estimated delivery: 3-4 business days</span>
                    )}
                  </div>

                  <Link
                    href={`/account/orders/${order._id}`}
                    className="btn btn-secondary px-5 py-2 text-[11px] uppercase tracking-wider font-bold"
                  >
                    Track Shipment
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
