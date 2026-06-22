"use client";

// ============================================================
// Component: RatingStars
// ============================================================

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
  showBadge?: boolean;
  className?: string;
}

export default function RatingStars({
  rating,
  count,
  size = "md",
  showCount = true,
  showBadge = false,
  className,
}: RatingStarsProps) {
  const starSizes = { sm: 10, md: 14, lg: 18 };
  const textSizes = { sm: "text-xs", md: "text-sm", lg: "text-base" };
  const starSize = starSizes[size];

  if (showBadge) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <span className="rating-badge">
          {rating.toFixed(1)}
          <Star size={10} fill="white" strokeWidth={0} />
        </span>
        {showCount && count !== undefined && (
          <span className={cn("text-gray-400", textSizes[size])}>
            ({count.toLocaleString("en-IN")})
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={starSize}
            className={
              star <= Math.floor(rating)
                ? "fill-yellow-400 text-yellow-400"
                : star <= rating + 0.5
                ? "fill-yellow-200 text-yellow-400"
                : "fill-gray-200 text-gray-300"
            }
            strokeWidth={1}
          />
        ))}
      </div>
      {showCount && count !== undefined && (
        <span className={cn("text-gray-400", textSizes[size])}>
          ({count.toLocaleString("en-IN")})
        </span>
      )}
    </div>
  );
}
