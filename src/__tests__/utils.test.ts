// ============================================================
// Unit Tests — Shoppe Utility Functions
// ============================================================

import { formatPrice, getEstimatedDelivery, getColorHex, calculateDiscount, slugify, truncate, getInitials } from "@/lib/utils";

// ── formatPrice ───────────────────────────────────────────────

describe("formatPrice", () => {
  it("formats a number as Indian Rupees", () => {
    const result = formatPrice(1999);
    expect(result).toContain("1,999");
    expect(result).toContain("₹");
  });

  it("formats zero as ₹0", () => {
    const result = formatPrice(0);
    expect(result).toContain("0");
    expect(result).toContain("₹");
  });

  it("formats large numbers with correct grouping", () => {
    const result = formatPrice(125000);
    expect(result).toContain("₹");
    expect(result).toMatch(/1,25,000|125,000/); // handles both locales
  });
});

// ── calculateDiscount ─────────────────────────────────────────

describe("calculateDiscount", () => {
  it("calculates 20% off correctly", () => {
    expect(calculateDiscount(1000, 800)).toBe(20);
  });

  it("calculates 50% off correctly", () => {
    expect(calculateDiscount(2000, 1000)).toBe(50);
  });

  it("returns 0 when no discount", () => {
    expect(calculateDiscount(500, 500)).toBe(0);
  });
});

// ── getEstimatedDelivery ──────────────────────────────────────

describe("getEstimatedDelivery", () => {
  it("returns a non-empty string", () => {
    const result = getEstimatedDelivery();
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("returns a future date (month or year string)", () => {
    const result = getEstimatedDelivery();
    const year = new Date().getFullYear();
    // The formatted date string should contain the current year (or next if Dec→Jan)
    expect(result).toMatch(new RegExp(`${year}|${year + 1}`));
  });
});

// ── getColorHex ───────────────────────────────────────────────

describe("getColorHex", () => {
  it("returns a valid hex for Black", () => {
    expect(getColorHex("Black")).toBe("#000000");
  });

  it("returns a valid hex for White", () => {
    expect(getColorHex("White")).toBe("#FFFFFF");
  });

  it("returns the fallback (#CCCCCC) for unknown color", () => {
    expect(getColorHex("fuchsiapurplecoralabstract")).toBe("#CCCCCC");
  });
});

// ── slugify ───────────────────────────────────────────────────

describe("slugify", () => {
  it("converts to lowercase with hyphens", () => {
    expect(slugify("Classic White T-Shirt")).toBe("classic-white-t-shirt");
  });

  it("removes special characters", () => {
    expect(slugify("Men's Casual Tee!")).toBe("mens-casual-tee");
  });
});

// ── truncate ──────────────────────────────────────────────────

describe("truncate", () => {
  it("returns the original string if within maxLength", () => {
    expect(truncate("Short text", 20)).toBe("Short text");
  });

  it("truncates with ellipsis", () => {
    const result = truncate("This is a much longer text that exceeds the limit", 20);
    expect(result).toHaveLength(23); // 20 chars + "..."
    expect(result.endsWith("...")).toBe(true);
  });
});

// ── getInitials ───────────────────────────────────────────────

describe("getInitials", () => {
  it("returns two-character initials for full names", () => {
    expect(getInitials("Rahul Sharma")).toBe("RS");
  });

  it("returns one character for single-word names", () => {
    expect(getInitials("Alice")).toBe("A");
  });
});
