"use client";

// ============================================================
// Component: Footer
// ============================================================

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Shirt,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Shield,
  Truck,
  RotateCcw,
  HeadphonesIcon,
} from "lucide-react";
import toast from "react-hot-toast";

const FOOTER_LINKS = {
  "Online Shopping": [
    { label: "Men", href: "/men" },
    { label: "Women", href: "/women" },
    { label: "Kids", href: "/kids" },
    { label: "New Arrivals", href: "/products?filter=new" },
    { label: "Sale", href: "/products?filter=sale" },
  ],
  "Customer Policies": [
    { label: "Contact Us", href: "/contact" },
    { label: "FAQ", href: "/faq" },
    { label: "T&C", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Return Policy", href: "/returns" },
    { label: "Shipping Info", href: "/shipping" },
  ],
  "Useful Links": [
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    { label: "Press", href: "/press" },
    { label: "Affiliate Program", href: "/affiliate" },
    { label: "Sitemap", href: "/sitemap.xml" },
  ],
};

const TRUST_BADGES = [
  { icon: Truck, title: "Free Delivery", desc: "On orders above ₹499" },
  { icon: RotateCcw, title: "Easy Returns", desc: "30-day return policy" },
  { icon: Shield, title: "Secure Payment", desc: "100% safe checkout" },
  { icon: HeadphonesIcon, title: "24/7 Support", desc: "Always here to help" },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const [email, setEmail] = useState("");

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("🎉 You're subscribed! Welcome to Shoppe family.", {
      duration: 4000,
    });
    setEmail("");
  };

  return (
    <footer className="bg-brand-charcoal text-gray-300 mt-auto">
      {/* Trust Badges */}
      <div className="border-b border-gray-700">
        <div className="container-app py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {TRUST_BADGES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-pink/10 rounded-full flex items-center justify-center shrink-0">
                  <Icon size={20} className="text-brand-pink" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{title}</p>
                  <p className="text-gray-400 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="bg-brand-pink/10 border-b border-gray-700">
        <div className="container-app py-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
              <h3 className="text-white font-bold text-lg mb-1">
                Subscribe & Get 20% Off!
              </h3>
              <p className="text-gray-400 text-sm">
                Get the latest trends, exclusive deals, and style tips delivered to your inbox.
              </p>
            </div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex w-full md:w-auto md:min-w-[380px]"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 bg-white/10 text-white placeholder-gray-400 border border-gray-600 rounded-l-md text-sm focus:outline-none focus:border-brand-pink"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-brand-pink text-white font-semibold text-sm rounded-r-md hover:bg-brand-pink-dark transition-colors flex items-center gap-2 shrink-0"
              >
                Subscribe
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container-app py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-brand-pink rounded-sm flex items-center justify-center">
                <Shirt size={20} className="text-white" />
              </div>
              <div>
                <span className="font-serif font-bold text-xl text-white tracking-tight">
                  SHOPPE
                </span>
                <span className="block text-[10px] text-gray-400 tracking-[0.3em] uppercase -mt-1">
                  Fashion
                </span>
              </div>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-6 max-w-xs">
              India&apos;s premier fashion destination. Discover the latest trends in men&apos;s, women&apos;s, and kids&apos; clothing at unbeatable prices.
            </p>

            {/* Contact */}
            <div className="space-y-2 mb-6">
              {[
                { icon: Phone, text: "+91 98765 43210" },
                { icon: Mail, text: "support@shoppe.com" },
                { icon: MapPin, text: "Mumbai, Maharashtra, India" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-gray-400">
                  <Icon size={14} className="text-brand-pink shrink-0" />
                  {text}
                </div>
              ))}
            </div>

            {/* Social */}
            <div className="flex gap-3">
              {[
                {
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                    </svg>
                  ),
                  href: "#",
                  label: "Instagram"
                },
                {
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
                    </svg>
                  ),
                  href: "#",
                  label: "Twitter"
                },
                {
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                    </svg>
                  ),
                  href: "#",
                  label: "Facebook"
                },
                {
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z"/>
                      <path d="m10 15 5-3-5-3z"/>
                    </svg>
                  ),
                  href: "#",
                  label: "YouTube"
                },
              ].map(({ icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center text-gray-400 hover:bg-brand-pink hover:text-white transition-all duration-200"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">
                {title}
              </h4>
              <ul className="space-y-2">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-gray-400 hover:text-brand-pink transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-700">
        <div className="container-app py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2024 Shoppe. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>We accept:</span>
            {["Visa", "Mastercard", "UPI", "RuPay", "NetBanking"].map((method) => (
              <span
                key={method}
                className="px-2 py-1 bg-gray-700 rounded text-gray-300 font-medium"
              >
                {method}
              </span>
            ))}
          </div>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-gray-300">Terms</Link>
            <Link href="/privacy" className="hover:text-gray-300">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
