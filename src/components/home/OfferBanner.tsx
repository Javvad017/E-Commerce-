"use client";

// ============================================================
// Component: OfferBanner — Seasonal offers and promotions
// ============================================================

import Link from "next/link";
import { motion } from "framer-motion";
import { Tag, Clock, ArrowRight, Zap } from "lucide-react";
import { useState, useEffect } from "react";

interface OfferCard {
  id: number;
  title: string;
  discount: string;
  description: string;
  code?: string;
  href: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  icon: React.ReactNode;
  endDate?: Date;
}

const OFFERS: OfferCard[] = [
  {
    id: 1,
    title: "Summer Sale",
    discount: "Up to 70% OFF",
    description: "On all summer essentials — dresses, shorts, tees & more",
    code: "SUMMER70",
    href: "/products?filter=sale",
    bgColor: "bg-gradient-to-br from-pink-500 to-rose-600",
    textColor: "text-white",
    accentColor: "bg-white/20",
    icon: <Tag size={24} />,
  },
  {
    id: 2,
    title: "Flash Sale",
    discount: "Flat ₹500 OFF",
    description: "On orders above ₹2000. Limited time offer!",
    code: "FLASH500",
    href: "/products",
    bgColor: "bg-gradient-to-br from-amber-500 to-orange-600",
    textColor: "text-white",
    accentColor: "bg-white/20",
    icon: <Zap size={24} />,
    endDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours from now
  },
  {
    id: 3,
    title: "New User Deal",
    discount: "20% OFF",
    description: "On your first order. Valid on all categories!",
    code: "WELCOME20",
    href: "/auth/register",
    bgColor: "bg-gradient-to-br from-violet-500 to-purple-700",
    textColor: "text-white",
    accentColor: "bg-white/20",
    icon: <Tag size={24} />,
  },
];

function Countdown({ endDate }: { endDate: Date }) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const update = () => {
      const diff = endDate.getTime() - Date.now();
      if (diff <= 0) return;
      setTimeLeft({
        h: Math.floor(diff / 3_600_000),
        m: Math.floor((diff % 3_600_000) / 60_000),
        s: Math.floor((diff % 60_000) / 1_000),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [endDate]);

  return (
    <div className="flex items-center gap-1.5 mt-2">
      <Clock size={12} className="opacity-80" />
      <span className="text-xs opacity-80">Ends in:</span>
      {[
        { label: "h", value: timeLeft.h },
        { label: "m", value: timeLeft.m },
        { label: "s", value: timeLeft.s },
      ].map(({ label, value }) => (
        <span key={label} className="bg-white/25 rounded px-1.5 py-0.5 text-xs font-mono font-bold">
          {String(value).padStart(2, "0")}{label}
        </span>
      ))}
    </div>
  );
}

export default function OfferBanner() {
  return (
    <section className="py-10 bg-gray-50">
      <div className="container-app">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-heading">Hot Offers</h2>
            <p className="section-subheading">Limited time deals you don&apos;t want to miss</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {OFFERS.map((offer, index) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={offer.href} className="block group">
                <div
                  className={`relative overflow-hidden rounded-2xl p-6 ${offer.bgColor} ${offer.textColor} hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1`}
                >
                  {/* Background decoration */}
                  <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
                  <div className="absolute -right-2 -bottom-8 w-24 h-24 rounded-full bg-white/5" />

                  <div className="relative z-10">
                    <div className={`inline-flex items-center gap-2 ${offer.accentColor} rounded-full px-3 py-1.5 text-sm font-semibold mb-3`}>
                      {offer.icon}
                      {offer.title}
                    </div>
                    <div className="text-3xl font-bold mb-1">{offer.discount}</div>
                    <p className="text-sm opacity-80 mb-3 leading-relaxed">{offer.description}</p>

                    {offer.endDate && <Countdown endDate={offer.endDate} />}

                    {offer.code && (
                      <div className="mt-3 inline-flex items-center gap-2 bg-white/20 rounded-md px-3 py-1.5">
                        <span className="text-xs opacity-70">Code:</span>
                        <span className="font-mono font-bold text-sm tracking-widest">
                          {offer.code}
                        </span>
                      </div>
                    )}

                    <div className="mt-4 flex items-center gap-1 text-sm font-semibold group-hover:gap-2 transition-all">
                      Shop Now <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
