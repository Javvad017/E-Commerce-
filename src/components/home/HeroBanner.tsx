"use client";

// ============================================================
// HeroBanner — Editorial, full-screen Shoppe-style
// Split layout: text left, image right / Full bleed with text
// ============================================================

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Slide {
  id: number;
  eyebrow: string;
  headline: string;
  headlineItalic?: string;
  sub: string;
  cta: string;
  ctaLink: string;
  image: string;
  imageFocus: string;
  bgColor: string;
  textDark: boolean;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    eyebrow: "Men's Edit — SS 2026",
    headline: "Refined",
    headlineItalic: "Classics",
    sub: "Timeless pieces for the modern gentleman",
    cta: "Shop Men",
    ctaLink: "/men",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=1600&q=90",
    imageFocus: "center top",
    bgColor: "#F0EDE8",
    textDark: true,
  },
  {
    id: 2,
    eyebrow: "Up to 60% Off",
    headline: "Summer",
    headlineItalic: "Sale",
    sub: "Limited time — shop the best deals of the season",
    cta: "Shop Sale",
    ctaLink: "/products?filter=sale",
    image: "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=1600&q=90",
    imageFocus: "center top",
    bgColor: "#1a1916",
    textDark: false,
  },
  {
    id: 3,
    eyebrow: "New Arrivals",
    headline: "Dress to",
    headlineItalic: "Impress",
    sub: "The season's most coveted styles, now available",
    cta: "Explore Women",
    ctaLink: "/women",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=90",
    imageFocus: "center top",
    bgColor: "#F7F3EE",
    textDark: true,
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setCurrent((p) => (p + 1) % SLIDES.length), []);
  const prev = useCallback(() => setCurrent((p) => (p - 1 + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [paused, next]);

  const slide = SLIDES[current];

  return (
    <section
      className="relative overflow-hidden"
      style={{ height: "clamp(480px, 75vh, 800px)", background: slide.bgColor }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Full background image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt={slide.headline}
            fill
            className="object-cover"
            style={{ objectPosition: slide.imageFocus }}
            priority
            sizes="100vw"
          />
          {/* Gradient — text side */}
          {slide.textDark ? (
            <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/60 to-transparent" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 h-full container-app flex items-end pb-16 md:items-center md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`txt-${slide.id}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="max-w-xl"
          >
            {/* Eyebrow */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="eyebrow mb-4"
              style={{ color: slide.textDark ? "#C8956C" : "#C8956C" }}
            >
              {slide.eyebrow}
            </motion.p>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="hero-headline mb-4"
              style={{ color: slide.textDark ? "#1a1916" : "#ffffff" }}
            >
              {slide.headline}
              {slide.headlineItalic && (
                <>
                  <br />
                  <em className="font-light italic">{slide.headlineItalic}</em>
                </>
              )}
            </motion.h1>

            {/* Sub */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-[15px] mb-8 leading-relaxed"
              style={{ color: slide.textDark ? "#524F48" : "rgba(255,255,255,0.85)" }}
            >
              {slide.sub}
            </motion.p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-4"
            >
              <Link
                href={slide.ctaLink}
                className="btn group"
                style={{
                  background: slide.textDark ? "#1a1916" : "#fff",
                  color: slide.textDark ? "#fff" : "#1a1916",
                }}
              >
                {slide.cta}
                <ArrowRight
                  size={15}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
              <Link
                href="/products"
                className="text-[13px] font-semibold tracking-wide underline underline-offset-4 hover-underline transition-opacity opacity-70 hover:opacity-100"
                style={{ color: slide.textDark ? "#1a1916" : "#fff" }}
              >
                View All
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide counter + arrows — bottom right */}
      <div className="absolute bottom-8 right-8 md:right-12 z-10 flex items-center gap-4">
        {/* Counter */}
        <span className="text-[11px] font-semibold tracking-widest"
          style={{ color: slide.textDark ? "#9E9C98" : "rgba(255,255,255,0.6)" }}>
          {String(current + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
        </span>

        {/* Dots */}
        <div className="flex gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="transition-all duration-300"
              style={{
                width: i === current ? 24 : 6,
                height: 6,
                borderRadius: 99,
                background: slide.textDark
                  ? (i === current ? "#1a1916" : "#C9C8C5")
                  : (i === current ? "#fff" : "rgba(255,255,255,0.4)"),
              }}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Arrows */}
        <div className="flex gap-1">
          {[{ fn: prev, icon: <ChevronLeft size={16} /> }, { fn: next, icon: <ChevronRight size={16} /> }].map(
            ({ fn, icon }, i) => (
              <button
                key={i}
                onClick={fn}
                className="w-9 h-9 rounded-full border flex items-center justify-center transition-all"
                style={{
                  borderColor: slide.textDark ? "#E2E1DF" : "rgba(255,255,255,0.3)",
                  color: slide.textDark ? "#524F48" : "rgba(255,255,255,0.8)",
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = slide.textDark ? "#F7F7F5" : "rgba(255,255,255,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                {icon}
              </button>
            )
          )}
        </div>
      </div>

      {/* Progress line */}
      {!paused && (
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-black/10 z-10">
          <motion.div
            key={current}
            className="h-full"
            style={{ background: slide.textDark ? "#1a1916" : "#fff" }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 6, ease: "linear" }}
          />
        </div>
      )}
    </section>
  );
}
