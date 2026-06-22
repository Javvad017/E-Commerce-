"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Ticket, 
  Users, 
  LogOut, 
  Menu, 
  X, 
  ArrowLeft, 
  ShieldAlert, 
  User as UserIcon,
  Home
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";
import type { User } from "@/types/user";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket },
  { label: "Customers", href: "/admin/customers", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle Logout
  const handleLogout = () => {
    logout();
    router.push("/auth");
  };

  // Render a dark, high-end skeleton screen during hydration
  if (!mounted) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <span className="text-neutral-400 text-sm tracking-wider uppercase font-medium">Loading Shoppe Admin...</span>
        </div>
      </div>
    );
  }

  // Guard: If not logged in or not admin, show premium Access Denied page
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-900/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] bg-rose-950/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-md w-full text-center relative z-10 border border-neutral-800 bg-neutral-900/40 backdrop-blur-xl p-8 rounded-2xl shadow-2xl">
          <div className="w-16 h-16 bg-red-950/40 text-red-500 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
            <ShieldAlert size={32} />
          </div>
          
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Access Denied</h1>
          <p className="text-neutral-400 text-sm mb-8 leading-relaxed">
            Unauthorized access. Administrative privileges are required to view this panel. If you have an admin account, please log in with it.
          </p>

          <div className="flex flex-col gap-3">
            <Link 
              href="/auth"
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-semibold text-sm hover:from-red-500 hover:to-rose-500 transition shadow-[0_4px_15px_rgba(225,29,72,0.3)] flex items-center justify-center gap-2"
            >
              Sign In as Admin
            </Link>
            <Link 
              href="/"
              className="w-full py-3 px-4 rounded-xl border border-neutral-800 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} /> Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex text-neutral-900 antialiased">
      {/* SIDEBAR - DESKTOP */}
      <aside className="hidden md:flex md:w-64 md:flex-col fixed inset-y-0 bg-neutral-900 text-white border-r border-neutral-800 z-30">
        {/* Logo area */}
        <div className="h-16 flex items-center px-6 border-b border-neutral-800 gap-2.5">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md">
            S
          </div>
          <span className="font-bold text-lg tracking-wider font-sans uppercase">
            Shoppe <span className="text-[10px] bg-neutral-800 text-neutral-400 py-0.5 px-2.5 rounded-full ml-1 normal-case tracking-normal">Admin</span>
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-primary text-white shadow-[0_4px_12px_rgba(255,63,108,0.25)]"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-800"
                )}
              >
                <Icon size={18} className={cn("transition-transform duration-200 group-hover:scale-110", isActive ? "text-white" : "text-neutral-400 group-hover:text-white")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User profile footer info */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950/40 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-primary font-bold text-sm">
              {user.name ? user.name.charAt(0).toUpperCase() : <UserIcon size={16} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-neutral-500 truncate">{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <Link
              href="/"
              className="py-2 px-3 rounded-lg border border-neutral-800 hover:bg-neutral-800 text-[11px] font-medium text-neutral-400 hover:text-white transition flex items-center justify-center gap-1.5"
            >
              <Home size={12} /> Store
            </Link>
            <button
              onClick={handleLogout}
              className="py-2 px-3 rounded-lg bg-neutral-800 hover:bg-red-900/30 text-[11px] font-medium text-neutral-400 hover:text-red-400 transition flex items-center justify-center gap-1.5"
            >
              <LogOut size={12} /> Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      <AnimatePresenceMobileSidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        pathname={pathname}
        user={user}
        onLogout={handleLogout}
      />

      {/* MAIN CONTAINER */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* MOBILE HEADER */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-neutral-200 h-16 flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 text-neutral-500 hover:text-neutral-900 md:hidden rounded-lg hover:bg-neutral-100 transition"
              aria-label="Toggle Sidebar"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-base font-bold tracking-tight text-neutral-900 md:text-lg">
              {NAV_ITEMS.find((item) => item.href === pathname)?.label || "Admin Panel"}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex text-xs bg-primary/10 text-primary py-1 px-3 rounded-full font-medium">
              Administrator Access
            </span>
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {user.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

// Simple internal helper component for mobile drawer layout to avoid import complexity
function AnimatePresenceMobileSidebar({
  isOpen,
  onClose,
  pathname,
  user,
  onLogout,
}: {
  isOpen: boolean;
  onClose: () => void;
  pathname: string;
  user: User;
  onLogout: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Sidebar drawer content */}
      <div className="relative flex flex-col w-64 max-w-xs bg-neutral-900 text-white h-full shadow-2xl transition-transform duration-300 z-10">
        <div className="h-16 flex items-center justify-between px-6 border-b border-neutral-800">
          <span className="font-bold text-base tracking-wider uppercase">Shoppe Admin</span>
          <button
            onClick={onClose}
            className="p-1.5 -mr-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-white shadow-md"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-800"
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-800 bg-neutral-950/40 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-primary font-bold text-xs">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-neutral-500 truncate">{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={onClose}
              className="py-2 px-2.5 rounded-lg border border-neutral-800 text-center text-[10px] text-neutral-400 hover:text-white transition flex items-center justify-center gap-1"
            >
              <Home size={10} /> Store
            </Link>
            <button
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="py-2 px-2.5 rounded-lg bg-neutral-800 text-center text-[10px] text-neutral-400 hover:text-red-400 transition flex items-center justify-center gap-1"
            >
              <LogOut size={10} /> Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
