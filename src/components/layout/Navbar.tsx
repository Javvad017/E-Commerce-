"use client";

// ============================================================
// Navbar — Premium Editorial Fashion Style (Shoppe-inspired)
// Clean white, minimal, typographic
// ============================================================

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  MapPin,
  Bell,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useAuthStore } from "@/store/authStore";
import { productService } from "@/services/productService";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  {
    label: "New In",
    href: "/products?filter=new",
    sub: [],
  },
  {
    label: "Men",
    href: "/men",
    sub: [
      { label: "All Men's", href: "/men" },
      { label: "T-Shirts", href: "/products?category=men&sub=t-shirts" },
      { label: "Shirts", href: "/products?category=men&sub=shirts" },
      { label: "Jeans", href: "/products?category=men&sub=jeans" },
      { label: "Trousers", href: "/products?category=men&sub=trousers" },
      { label: "Hoodies", href: "/products?category=men&sub=hoodies" },
      { label: "Jackets", href: "/products?category=men&sub=jackets" },
      { label: "Suits & Formals", href: "/products?category=men&sub=suits" },
    ],
  },
  {
    label: "Women",
    href: "/women",
    sub: [
      { label: "All Women's", href: "/women" },
      { label: "Tops & Tees", href: "/products?category=women&sub=tops" },
      { label: "Dresses", href: "/products?category=women&sub=dresses" },
      { label: "Jeans", href: "/products?category=women&sub=jeans" },
      { label: "Skirts", href: "/products?category=women&sub=skirts" },
      { label: "Blazers", href: "/products?category=women&sub=blazers" },
      { label: "Sarees & Kurtis", href: "/products?category=women&sub=ethnic" },
    ],
  },
  {
    label: "Kids",
    href: "/kids",
    sub: [
      { label: "All Kids'", href: "/kids" },
      { label: "Boys", href: "/products?category=kids&sub=boys" },
      { label: "Girls", href: "/products?category=kids&sub=girls" },
      { label: "Infants", href: "/products?category=kids&sub=infants" },
    ],
  },
  {
    label: "Sale",
    href: "/products?filter=sale",
    sub: [],
    highlight: true,
  },
];

const TRENDING_SEARCHES = [
  "summer dresses",
  "oversized shirts",
  "slim fit jeans",
  "party wear",
  "ethnic wear",
  "formal shirts",
];

export default function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ text: string; brand: string; category: string; slug: string }[]>([]);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const { getItemCount } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const cartCount = getItemCount();
  const wishlistCount = wishlistItems.length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
    if (!searchOpen) {
      setSuggestions([]);
      setSelectedSuggestion(-1);
    }
  }, [searchOpen]);

  // Debounced search suggestions
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || q.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsFetchingSuggestions(true);
    const debounceTimer = setTimeout(async () => {
      try {
        const results = await productService.getSearchSuggestions(q);
        setSuggestions(results.slice(0, 6));
      } catch {
        setSuggestions([]);
      } finally {
        setIsFetchingSuggestions(false);
      }
    }, 300);

    return () => {
      clearTimeout(debounceTimer);
      setIsFetchingSuggestions(false);
    };
  }, [searchQuery]);

  // Handle mobile menu open state (scroll lock & focus restore)
  useEffect(() => {
    if (mobileMenuOpen) {
      const activeElement = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";

      const focusTimeout = setTimeout(() => {
        if (drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]'
          );
          if (focusable.length > 0) {
            focusable[0].focus();
          }
        }
      }, 50);

      return () => {
        clearTimeout(focusTimeout);
        document.body.style.overflow = "";
        if (activeElement) {
          activeElement.focus();
        }
      };
    }
  }, [mobileMenuOpen]);

  // Handle escape key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  // Handle window resize (close mobile menu if resized to desktop)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSuggestionKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedSuggestion((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedSuggestion((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Escape") {
      setSuggestions([]);
      setSelectedSuggestion(-1);
    } else if (e.key === "Enter" && selectedSuggestion >= 0) {
      e.preventDefault();
      const s = suggestions[selectedSuggestion];
      router.push(`/products/${s.slug}`);
      setSearchOpen(false);
      setSearchQuery("");
      setSuggestions([]);
    }
  };

  const selectSuggestion = (slug: string) => {
    router.push(`/products/${slug}`);
    setSearchOpen(false);
    setSearchQuery("");
    setSuggestions([]);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    if (!drawerRef.current) return;

    const focusable = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]'
      )
    );

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        last.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <span className="tracking-widest text-xs">
          FREE SHIPPING ON ORDERS ABOVE ₹499 &nbsp;·&nbsp; USE CODE&nbsp;
          <strong>WELCOME20</strong>&nbsp; FOR 20% OFF
        </span>
      </div>

      {/* Main Navbar */}
      <header
        className={cn(
          "navbar transition-shadow duration-300",
          scrolled && "shadow-[0_2px_20px_rgba(0,0,0,0.06)]"
        )}
        style={{ zIndex: 40 }}
      >
        <div className="container-app h-full flex items-center justify-between gap-6">
          {/* ── Logo (Left) ── */}
          <Link
            href="/"
            className="shrink-0 flex flex-col leading-none"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span
              className="font-serif font-semibold tracking-tight text-[#1a1916]"
              style={{ fontSize: "clamp(18px, 2vw, 24px)" }}
            >
              SHOPPE
            </span>
            <span className="text-[9px] tracking-[0.32em] uppercase text-[#9E9C98] font-medium -mt-0.5">
              Fashion
            </span>
          </Link>

          {/* ── Desktop Nav ── */}
          <nav className="hidden lg:flex items-center gap-1 flex-1">
            {NAV_LINKS.map((link) => (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() => setHoveredNav(link.label)}
                onMouseLeave={() => setHoveredNav(null)}
              >
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-1 px-3.5 py-2 text-[13px] font-medium tracking-wide transition-colors rounded-sm",
                    link.highlight
                      ? "text-[#C0392B] font-semibold"
                      : "text-[#524F48] hover:text-[#1a1916]",
                    hoveredNav === link.label && !link.highlight && "text-[#1a1916]"
                  )}
                >
                  {link.label}
                  {link.sub.length > 0 && (
                    <ChevronDown
                      size={12}
                      className={cn(
                        "transition-transform duration-200 opacity-50",
                        hoveredNav === link.label && "rotate-180 opacity-80"
                      )}
                    />
                  )}
                </Link>

                {/* Mega dropdown */}
                <AnimatePresence>
                  {hoveredNav === link.label && link.sub.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 top-full pt-2 z-50"
                    >
                      <div className="bg-white border border-[#F0EFED] rounded-lg shadow-[0_8px_40px_rgba(0,0,0,0.1)] overflow-hidden min-w-[180px] py-2">
                        {link.sub.map((sub) => (
                          <Link
                            key={sub.label}
                            href={sub.href}
                            className="block px-5 py-2.5 text-[13px] text-[#524F48] hover:text-[#1a1916] hover:bg-[#FAFAF8] transition-colors font-medium"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          {/* ── Right Icons (Right) ── */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Search */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-11 h-11 flex items-center justify-center text-[#524F48] hover:text-[#1a1916] hover:bg-[#F7F7F5] rounded-full transition-colors"
              aria-label="Search"
            >
              <Search size={19} strokeWidth={1.5} />
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative w-11 h-11 flex items-center justify-center text-[#524F48] hover:text-[#1a1916] hover:bg-[#F7F7F5] rounded-full transition-colors"
              aria-label="Wishlist"
            >
              <Heart size={19} strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#1a1916] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative w-11 h-11 flex items-center justify-center text-[#524F48] hover:text-[#1a1916] hover:bg-[#F7F7F5] rounded-full transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag size={19} strokeWidth={1.5} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#1a1916] text-white text-[9px] font-bold rounded-full flex items-center justify-center"
                >
                  {cartCount > 9 ? "9+" : cartCount}
                </motion.span>
              )}
            </Link>

            {/* User Account Menu (Desktop only - hidden on mobile/tablet because it is inside the Drawer) */}
            <div className="relative hidden lg:block">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-11 h-11 flex items-center justify-center text-[#524F48] hover:text-[#1a1916] hover:bg-[#F7F7F5] rounded-full transition-colors gap-1.5"
                aria-label="Account"
              >
                <User size={19} strokeWidth={1.5} />
                {isAuthenticated && (
                  <span className="hidden md:block text-[13px] font-medium text-[#1a1916] max-w-[72px] truncate">
                    {user?.name?.split(" ")[0]}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-60 bg-white border border-[#F0EFED] rounded-lg shadow-[0_12px_48px_rgba(0,0,0,0.12)] overflow-hidden z-50"
                    onMouseLeave={() => setUserMenuOpen(false)}
                  >
                    {isAuthenticated ? (
                      <>
                        <div className="px-5 py-4 border-b border-[#F7F7F5]">
                          <p className="text-[13px] font-semibold text-[#1a1916] truncate">
                            {user?.name}
                          </p>
                          <p className="text-[12px] text-[#9E9C98] truncate mt-0.5">
                            {user?.email}
                          </p>
                        </div>
                        <div className="py-1">
                          {[
                            { icon: User, label: "My Profile", href: "/account/profile" },
                            { icon: Package, label: "My Orders", href: "/account/orders" },
                            { icon: Heart, label: "Wishlist", href: "/wishlist" },
                            { icon: MapPin, label: "Addresses", href: "/account/addresses" },
                            { icon: Bell, label: "Notifications", href: "/account/notifications" },
                          ].map(({ icon: Icon, label, href }) => (
                            <Link
                              key={label}
                              href={href}
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center gap-3 px-5 py-2.5 text-[13px] text-[#524F48] hover:bg-[#FAFAF8] hover:text-[#1a1916] transition-colors"
                            >
                              <Icon size={15} strokeWidth={1.5} />
                              {label}
                            </Link>
                          ))}
                        </div>
                        <div className="border-t border-[#F0EFED] py-1">
                          <button
                            onClick={() => { logout(); setUserMenuOpen(false); }}
                            className="flex items-center gap-3 w-full px-5 py-2.5 text-[13px] text-[#C0392B] hover:bg-red-50 transition-colors"
                          >
                            <LogOut size={15} strokeWidth={1.5} />
                            Sign Out
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="p-5">
                        <p className="text-[14px] font-semibold text-[#1a1916] mb-1">
                          Hello, Guest!
                        </p>
                        <p className="text-[12px] text-[#9E9C98] mb-4">
                          Sign in for a personalized experience
                        </p>
                        <div className="flex flex-col gap-2">
                          <Link
                            href="/auth/login"
                            onClick={() => setUserMenuOpen(false)}
                            className="btn btn-primary w-full text-center py-2.5 text-[12px]"
                          >
                            Sign In
                          </Link>
                          <Link
                            href="/auth/register"
                            onClick={() => setUserMenuOpen(false)}
                            className="btn btn-secondary w-full text-center py-2.5 text-[12px]"
                          >
                            Create Account
                          </Link>
                        </div>
                        <div className="mt-4 pt-4 border-t border-[#F0EFED] space-y-2">
                          <Link
                            href="/account/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 text-[12px] text-[#524F48] hover:text-[#1a1916] transition-colors"
                          >
                            <Package size={14} strokeWidth={1.5} /> Track Order
                          </Link>
                          <Link
                            href="/wishlist"
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 text-[12px] text-[#524F48] hover:text-[#1a1916] transition-colors"
                          >
                            <Heart size={14} strokeWidth={1.5} /> Saved Items
                          </Link>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button (Hamburger) */}
            <button
              ref={triggerRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-11 h-11 flex items-center justify-center text-[#524F48] hover:text-[#1a1916] hover:bg-[#F7F7F5] rounded-full transition-colors ml-1"
              aria-label={mobileMenuOpen ? "Close Menu" : "Open Menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-side-drawer"
            >
              {mobileMenuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        {/* ── Search Overlay ── */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-[#F0EFED] overflow-hidden bg-white"
            >
              <div className="container-app py-5">
                <form onSubmit={handleSearch}>
                  <div className="relative max-w-2xl mx-auto">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9E9C98]"
                      strokeWidth={1.5}
                    />
                    <input
                      ref={searchRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSelectedSuggestion(-1);
                      }}
                      onKeyDown={handleSuggestionKeyDown}
                      placeholder="Search for products, brands, categories..."
                      className="w-full pl-12 pr-16 py-4 text-[15px] bg-[#FAFAF8] border border-[#E2E1DF] rounded-lg outline-none focus:border-[#1a1916] focus:bg-white transition-all"
                      aria-label="Search products"
                      aria-autocomplete="list"
                      aria-haspopup={suggestions.length > 0 ? "listbox" : "false"}
                      autoComplete="off"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSuggestions([]);
                          searchRef.current?.focus();
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9E9C98] hover:text-[#1a1916]"
                        aria-label="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}

                    {/* Search suggestions dropdown */}
                    {suggestions.length > 0 && (
                      <ul
                        role="listbox"
                        className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E2E1DF] rounded-lg shadow-lg overflow-hidden z-50"
                      >
                        {suggestions.map((s, i) => (
                          <li
                            key={s.slug}
                            role="option"
                            aria-selected={i === selectedSuggestion}
                          >
                            <button
                              type="button"
                              onClick={() => selectSuggestion(s.slug)}
                              className={cn(
                                "w-full text-left px-4 py-3 flex items-center gap-3 text-sm transition-colors hover:bg-[#FAFAF8]",
                                i === selectedSuggestion && "bg-[#FAFAF8]"
                              )}
                            >
                              <Search size={14} className="text-[#9E9C98] shrink-0" />
                              <span className="flex-1 font-medium text-[#1a1916] truncate">{s.text}</span>
                              <span className="text-[11px] text-[#9E9C98] shrink-0 capitalize">{s.category}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Subtle loading spinner */}
                    {isFetchingSuggestions && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <div className="w-4 h-4 border-2 border-[#E2E1DF] border-t-[#FF3F6C] rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                </form>
                {/* Trending */}
                <div className="mt-4 max-w-2xl mx-auto">
                  <p className="text-[11px] font-semibold tracking-widest uppercase text-[#9E9C98] mb-3">
                    Trending Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        onClick={() => {
                          router.push(`/products?search=${encodeURIComponent(term)}`);
                          setSearchOpen(false);
                        }}
                        className="category-chip text-[12px] py-1.5"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Mobile Menu Side Drawer ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop Dark Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 lg:hidden"
              style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 50 }}
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Side Drawer Panel */}
            <motion.div
              ref={drawerRef}
              onKeyDown={handleTabKey}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed left-0 top-0 bottom-0 w-[80vw] max-w-[320px] sm:max-w-[400px] h-[100vh] bg-white lg:hidden flex flex-col shadow-[10px_0_30px_rgba(0,0,0,0.15)]"
              style={{ zIndex: 60 }}
              id="mobile-side-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation Menu"
            >
              {/* Mobile Drawer Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#F0EFED] shrink-0">
                <div>
                  <p className="font-serif font-semibold text-xl text-[#1a1916] tracking-tight">
                    SHOPPE
                  </p>
                  <p className="text-[10px] tracking-[0.3em] uppercase text-[#9E9C98]">Fashion</p>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-11 h-11 flex items-center justify-center hover:bg-[#F7F7F5] rounded-full transition-colors"
                  aria-label="Close menu"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              {/* Auth and User Account Details */}
              <div className="bg-[#FAFAF8] border-b border-[#F0EFED] shrink-0">
                {isAuthenticated ? (
                  <div className="px-6 py-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-[#1a1916] rounded-full flex items-center justify-center text-white font-semibold text-[13px]">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[14px] text-[#1a1916] truncate">{user?.name}</p>
                        <p className="text-[11px] text-[#9E9C98] truncate">{user?.email}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1 mt-2 border-t border-[#F0EFED] pt-2">
                      {[
                        { icon: User, label: "My Profile", href: "/account/profile" },
                        { icon: Package, label: "My Orders", href: "/account/orders" },
                        { icon: Heart, label: "Wishlist", href: "/wishlist" },
                        { icon: MapPin, label: "Addresses", href: "/account/addresses" },
                        { icon: Bell, label: "Notifications", href: "/account/notifications" },
                      ].map(({ icon: Icon, label, href }) => (
                        <Link
                          key={label}
                          href={href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 py-2 text-[13px] text-[#524F48] hover:text-[#1a1916] transition-colors"
                        >
                          <Icon size={15} strokeWidth={1.5} />
                          <span>{label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="px-6 py-5">
                    <p className="text-[13px] font-medium text-[#524F48] mb-3">
                      Sign in for a better experience
                    </p>
                    <div className="flex gap-2">
                      <Link
                        href="/auth/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex-1 btn btn-primary py-2.5 text-[12px] text-center"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/auth/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex-1 btn btn-secondary py-2.5 text-[12px] text-center"
                      >
                        Register
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Menu Items (Expanding accordion for nested links) */}
              <nav className="flex-1 py-2 overflow-y-auto">
                {NAV_LINKS.map((link) => {
                  const hasSub = link.sub.length > 0;
                  const isExpanded = expandedCategory === link.label;

                  return (
                    <div key={link.label} className="border-b border-[#F7F7F5]">
                      {hasSub ? (
                        <button
                          onClick={() => setExpandedCategory(isExpanded ? null : link.label)}
                          className={cn(
                            "w-full flex items-center justify-between px-6 h-12 text-[14px] font-medium transition-colors hover:bg-[#FAFAF8] text-[#1a1916]",
                            isExpanded && "bg-[#FAFAF8] font-semibold"
                          )}
                          aria-expanded={isExpanded}
                          aria-controls={`sub-menu-${link.label.toLowerCase()}`}
                        >
                          <span>{link.label}</span>
                          <ChevronDown
                            size={16}
                            className={cn(
                              "text-[#9E9C98] transition-transform duration-200",
                              isExpanded ? "rotate-180" : "-rotate-90"
                            )}
                          />
                        </button>
                      ) : (
                        <Link
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex items-center px-6 h-12 text-[14px] font-medium transition-colors hover:bg-[#FAFAF8]",
                            link.highlight ? "text-[#C0392B]" : "text-[#1a1916]"
                          )}
                        >
                          {link.label}
                        </Link>
                      )}

                      {/* Sub-menu nested category items */}
                      <AnimatePresence initial={false}>
                        {hasSub && isExpanded && (
                          <motion.div
                            id={`sub-menu-${link.label.toLowerCase()}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className="overflow-hidden bg-[#FAFAF8]"
                          >
                            <div className="py-1 border-t border-[#F7F7F5]">
                              {link.sub.map((sub) => (
                                <Link
                                  key={sub.label}
                                  href={sub.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="flex items-center px-10 h-11 text-[13px] text-[#524F48] hover:text-[#1a1916] hover:bg-[#F0EFED] transition-colors"
                                >
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>

              {/* Sign Out Button (Drawer Footer) */}
              {isAuthenticated && (
                <div className="border-t border-[#F0EFED] p-4 shrink-0 bg-[#FAFAF8]">
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 text-[13px] text-[#C0392B] w-full px-2 py-2 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <LogOut size={15} strokeWidth={1.5} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
