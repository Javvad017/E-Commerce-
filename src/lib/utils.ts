// ============================================================
// Utility Functions
// ============================================================

/**
 * Format price in Indian Rupees
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Calculate discount percentage
 */
export function calculateDiscount(original: number, discounted: number): number {
  return Math.round(((original - discounted) / original) * 100);
}

/**
 * Truncate text to a given length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

/**
 * Generate a URL-friendly slug from a string
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Get initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Debounce function for search
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Format date to readable string
 */
export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateString));
}

/**
 * Get estimated delivery date (3-5 business days)
 */
export function getEstimatedDelivery(): string {
  const date = new Date();
  date.setDate(date.getDate() + 5);
  return formatDate(date.toISOString());
}

/**
 * Class names utility (simple version of clsx)
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Check if running on client side
 */
export const isClient = typeof window !== "undefined";

/**
 * Get color hex from color name
 */
export const COLOR_MAP: Record<string, string> = {
  White: "#FFFFFF",
  Black: "#000000",
  Red: "#EF4444",
  Blue: "#3B82F6",
  "Dark Blue": "#1D4ED8",
  Navy: "#1E3A5F",
  Green: "#22C55E",
  Olive: "#84794E",
  Yellow: "#EAB308",
  Pink: "#EC4899",
  Purple: "#A855F7",
  Orange: "#F97316",
  Brown: "#92400E",
  Grey: "#6B7280",
  Gray: "#6B7280",
  Khaki: "#C3B091",
  Camel: "#C19A6B",
  "Light Blue": "#93C5FD",
  "Floral Pink": "#F9A8D4",
  "Floral Blue": "#93C5FD",
  "Floral Yellow": "#FDE68A",
  Multicolor: "linear-gradient(135deg, #f43f5e, #3b82f6, #22c55e)",
  Earthy: "#B5651D",
  "Ocean Blue": "#0077B6",
};

export function getColorHex(colorName: string): string {
  return COLOR_MAP[colorName] || "#CCCCCC";
}
