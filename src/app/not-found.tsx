"use client";

// ============================================================
// Page: Not Found (404)
// ============================================================

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-white px-6">
      <div className="max-w-md w-full text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-semibold tracking-[0.3em] uppercase text-[#C8956C] mb-3"
        >
          Error 404
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-serif text-4xl md:text-5xl text-[#1a1916] font-bold mb-4"
        >
          Page Not Found
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-[#524F48] text-sm leading-relaxed mb-8"
        >
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center"
        >
          <Link
            href="/"
            className="btn flex items-center justify-center gap-2 bg-[#1a1916] text-white hover:bg-[#333] transition-colors py-3.5 px-8"
          >
            <ArrowLeft size={16} />
            Back to Homepage
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
