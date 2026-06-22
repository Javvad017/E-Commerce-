"use client";

// ============================================================
// Global Error Boundary — catches rendering errors across
// the entire application (Next.js App Router error.tsx)
// ============================================================

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error to monitoring service in production
    console.error("[Global Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-rose-50/20 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Icon */}
        <div className="w-20 h-20 bg-amber-100 border border-amber-200 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle size={36} className="text-amber-600" />
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Something Went Wrong
          </h1>
          <p className="text-neutral-500 text-sm leading-relaxed">
            An unexpected error occurred while loading this page. Our team has
            been notified. Please try refreshing, or return to the home page.
          </p>
          {process.env.NODE_ENV === "development" && error?.message && (
            <details className="mt-4 text-left">
              <summary className="text-xs font-semibold text-neutral-400 cursor-pointer hover:text-neutral-600">
                Error Details (dev only)
              </summary>
              <pre className="mt-2 p-3 bg-neutral-100 border border-neutral-200 rounded-lg text-xs text-red-600 overflow-auto max-h-32 whitespace-pre-wrap break-words">
                {error.message}
                {error.digest && `\n\nDigest: ${error.digest}`}
              </pre>
            </details>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={reset}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-rose-500 text-white font-semibold text-sm hover:bg-rose-600 transition active:scale-95"
            aria-label="Try again"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl border border-neutral-200 bg-white text-neutral-700 font-semibold text-sm hover:bg-neutral-50 transition"
          >
            <Home size={16} />
            Back to Home
          </Link>
        </div>

        {/* Error code display */}
        {error?.digest && (
          <p className="text-xs text-neutral-400">
            Error reference: <code className="font-mono">{error.digest}</code>
          </p>
        )}
      </div>
    </div>
  );
}
