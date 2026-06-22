"use client";

// ============================================================
// Page: Account Notifications log
// ============================================================

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, ArrowLeft, Info, CheckCircle, Tag, ShoppingBag, X } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

interface Notification {
  id: string;
  type: "order" | "promo" | "info";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export default function NotificationsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error("Please sign in to view notifications");
      router.push("/auth/login?redirect=/account/notifications");
    }
  }, [isAuthenticated, authLoading, router]);

  // Seed default notifications on mount
  useEffect(() => {
    setNotifications([
      {
        id: "1",
        type: "promo",
        title: "Welcome Offer! Extra 20% Off",
        message: "Use code WELCOME20 at checkout for an extra 20% off on your first order. Happy shopping!",
        time: "Just now",
        read: false,
      },
      {
        id: "2",
        type: "promo",
        title: "Men's Collection Launch Special",
        message: "Get 30% off (up to ₹1000) on all Men's products using code MEN30. Limited time offer!",
        time: "2 hours ago",
        read: false,
      },
      {
        id: "3",
        type: "order",
        title: "Order Confirmed",
        message: "Your recent order has been successfully placed. You can track its status in the My Orders tab.",
        time: "1 day ago",
        read: true,
      },
      {
        id: "4",
        type: "info",
        title: "Free Shipping Threshold",
        message: "Shoppe now offers FREE delivery on all orders above ₹499 across India.",
        time: "3 days ago",
        read: true,
      },
    ]);
  }, []);

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success("Notification cleared");
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "order":
        return <CheckCircle size={18} className="text-green-600" />;
      case "promo":
        return <Tag size={18} className="text-brand-pink" />;
      default:
        return <Info size={18} className="text-blue-500" />;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center container-app py-16">
        <div className="skeleton w-12 h-12 rounded-full mb-4" />
        <div className="skeleton h-6 w-48 mb-2" />
        <div className="skeleton h-4 w-64" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-10">
      <div className="container-app max-w-2xl">
        {/* Back Link */}
        <Link href="/account/profile" className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-800 uppercase tracking-wider mb-6 transition-colors">
          <ArrowLeft size={14} /> Back to Profile
        </Link>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1a1916] flex items-center gap-2">
              <Bell size={24} className="text-brand-pink" /> Notifications
            </h1>
            <p className="text-xs text-gray-500 mt-1.5">
              Keep track of shipping alerts and promotional codes
            </p>
          </div>
          
          {notifications.some(n => !n.read) && (
            <button
              onClick={markAllAsRead}
              className="text-xs font-bold text-brand-pink hover:text-[#E02F5B] uppercase tracking-wider transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* Notifications list */}
        {notifications.length === 0 ? (
          <div className="bg-white border border-[#F0EFED] rounded-2xl p-8 text-center text-gray-400">
            <Bell size={32} className="mx-auto mb-2 text-gray-300" strokeWidth={1.5} />
            <p className="text-sm font-semibold">All caught up!</p>
            <p className="text-xs mt-1">No new notifications at this time.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item))}
                className={`bg-white border rounded-2xl p-5 flex gap-4 items-start relative group transition-all cursor-pointer ${
                  n.read ? "border-[#F0EFED]" : "border-pink-100 shadow-sm ring-1 ring-pink-50"
                }`}
              >
                {/* Icon Wrapper */}
                <div className={`p-3 rounded-2xl shrink-0 ${
                  n.type === "promo" ? "bg-pink-50" : n.type === "order" ? "bg-green-50" : "bg-blue-50"
                }`}>
                  {getIcon(n.type)}
                </div>

                {/* Content Details */}
                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className={`text-sm font-bold truncate pr-2 ${n.read ? "text-gray-700" : "text-gray-900 font-extrabold"}`}>
                      {n.title}
                    </h3>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap pt-0.5">{n.time}</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed mt-1">{n.message}</p>
                </div>

                {/* Dismiss button */}
                <button
                  onClick={(e) => deleteNotification(n.id, e)}
                  className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                  aria-label="Delete notification"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
