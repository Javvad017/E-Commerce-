"use client";

// ============================================================
// Page: Loading — Minimal Shoppe-style loader
// ============================================================

import { motion } from "framer-motion";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white">
      <div className="relative w-16 h-16">
        {/* Outer slow ring */}
        <motion.div
          className="absolute inset-0 border-2 border-gray-100 rounded-full"
          style={{ borderTopColor: "#1a1916" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
        {/* Inner fast ring */}
        <motion.div
          className="absolute inset-2 border-2 border-gray-100 rounded-full"
          style={{ borderBottomColor: "#C8956C" }}
          animate={{ rotate: -360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-6 font-serif text-[#1a1916] text-sm tracking-widest uppercase"
      >
        Loading Shoppe
      </motion.p>
    </div>
  );
}
