"use client";

// ============================================================
// Page: Offline Fallback
// Shown when the user navigates without internet and no
// cached version of the page exists.
// ============================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { WifiOff, RefreshCw, Home } from "lucide-react";

export default function OfflinePage() {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = () => {
    setIsRetrying(true);
    // Try to reload the page to reconnect
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-rose-50/30 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Icon */}
        <div className="relative mx-auto w-24 h-24">
          <div className="w-24 h-24 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
            <WifiOff size={40} className="text-rose-500" />
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-xs">!</span>
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            You&apos;re Offline
          </h1>
          <p className="text-neutral-500 text-sm leading-relaxed">
            It looks like your internet connection is unavailable. Shoppe needs
            an active connection to load the latest products and process your
            orders.
          </p>
        </div>

        {/* Suggestions */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-5 text-left space-y-3">
          <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
            Try these steps:
          </p>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold mt-0.5">1.</span>
              Check your Wi-Fi or mobile data connection.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold mt-0.5">2.</span>
              Try disabling and re-enabling airplane mode.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold mt-0.5">3.</span>
              Move closer to your router or access point.
            </li>
          </ul>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-rose-500 text-white font-semibold text-sm hover:bg-rose-600 transition active:scale-95 disabled:opacity-60"
            aria-label="Retry connection"
          >
            <RefreshCw size={16} className={isRetrying ? "animate-spin" : ""} />
            {isRetrying ? "Reconnecting..." : "Try Again"}
          </button>
          <Link
            href="/"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl border border-neutral-200 bg-white text-neutral-700 font-semibold text-sm hover:bg-neutral-50 transition"
          >
            <Home size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
