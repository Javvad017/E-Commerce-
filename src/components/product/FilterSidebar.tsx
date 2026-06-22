"use client";

// ============================================================
// Component: FilterSidebar
// ============================================================

import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { getColorHex } from "@/lib/utils";
import type { ProductFilters } from "@/types/product";

interface FilterSidebarProps {
  filters: ProductFilters;
  onFilterChange: (key: keyof ProductFilters, value: unknown) => void;
  onReset: () => void;
}

const CATEGORIES = ["men", "women", "kids", "accessories"];
const BRANDS = ["Shoppe", "Nike", "Puma", "H&M", "Zara", "Levi's", "Arrow", "Wrangler"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36"];
const COLORS = ["White", "Black", "Red", "Blue", "Navy", "Green", "Pink", "Yellow", "Orange", "Grey", "Khaki"];
const DISCOUNTS = [10, 20, 30, 40, 50, 60, 70];

interface FilterGroupProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function FilterGroup({ title, children, defaultOpen = true }: FilterGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 pb-4 mb-4 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full mb-3"
      >
        <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">{title}</h3>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

export default function FilterSidebar({ filters, onFilterChange, onReset }: FilterSidebarProps) {
  const hasActiveFilters =
    filters.category ||
    (filters.brand && filters.brand.length > 0) ||
    (filters.sizes && filters.sizes.length > 0) ||
    (filters.colors && filters.colors.length > 0) ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.minRating ||
    filters.minDiscount;

  const toggleArrayFilter = (key: "brand" | "sizes" | "colors", value: string) => {
    const current = (filters[key] as string[]) || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onFilterChange(key, updated.length ? updated : undefined);
  };

  return (
    <aside className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-bold text-gray-800 text-base uppercase tracking-wider">
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-brand-pink font-semibold flex items-center gap-1 hover:underline"
          >
            <X size={12} /> Clear All
          </button>
        )}
      </div>

      {/* Category */}
      <FilterGroup title="Category">
        <div className="space-y-2">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="category"
                checked={filters.category === cat}
                onChange={() =>
                  onFilterChange("category", filters.category === cat ? undefined : cat)
                }
                className="accent-brand-pink"
              />
              <span className="text-sm text-gray-600 group-hover:text-brand-pink capitalize transition-colors">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Price Range */}
      <FilterGroup title="Price Range">
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-gray-400 mb-1 block">Min (₹)</label>
              <input
                type="number"
                placeholder="0"
                value={filters.minPrice || ""}
                onChange={(e) =>
                  onFilterChange("minPrice", e.target.value ? Number(e.target.value) : undefined)
                }
                className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-brand-pink outline-none"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-400 mb-1 block">Max (₹)</label>
              <input
                type="number"
                placeholder="10000"
                value={filters.maxPrice || ""}
                onChange={(e) =>
                  onFilterChange("maxPrice", e.target.value ? Number(e.target.value) : undefined)
                }
                className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-brand-pink outline-none"
              />
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {[500, 1000, 2000, 5000].map((val) => (
              <button
                key={val}
                onClick={() => onFilterChange("maxPrice", val)}
                className={`text-xs px-2 py-1 rounded border transition-colors ${
                  filters.maxPrice === val
                    ? "border-brand-pink bg-pink-50 text-brand-pink"
                    : "border-gray-200 text-gray-500 hover:border-brand-pink"
                }`}
              >
                Under ₹{val.toLocaleString("en-IN")}
              </button>
            ))}
          </div>
        </div>
      </FilterGroup>

      {/* Brands */}
      <FilterGroup title="Brand">
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {BRANDS.map((brand) => (
            <label key={brand} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={(filters.brand || []).includes(brand)}
                onChange={() => toggleArrayFilter("brand", brand)}
                className="accent-brand-pink"
              />
              <span className="text-sm text-gray-600 group-hover:text-brand-pink transition-colors">
                {brand}
              </span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Size */}
      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => toggleArrayFilter("sizes", size)}
              className={`min-w-[40px] px-2 py-1.5 text-xs font-medium rounded border transition-all ${
                (filters.sizes || []).includes(size)
                  ? "border-brand-pink bg-brand-pink text-white"
                  : "border-gray-200 text-gray-600 hover:border-brand-pink hover:text-brand-pink"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterGroup>

      {/* Color */}
      <FilterGroup title="Color">
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => {
            const hex = getColorHex(color);
            const selected = (filters.colors || []).includes(color);
            return (
              <button
                key={color}
                onClick={() => toggleArrayFilter("colors", color)}
                title={color}
                className={`w-7 h-7 rounded-full border-2 transition-all ${
                  selected
                    ? "border-brand-pink scale-110 shadow-md"
                    : "border-gray-200 hover:border-gray-400"
                }`}
                style={{ background: hex }}
                aria-label={color}
              />
            );
          })}
        </div>
      </FilterGroup>

      {/* Rating */}
      <FilterGroup title="Customer Rating">
        {[4, 3, 2, 1].map((rating) => (
          <label key={rating} className="flex items-center gap-2 cursor-pointer mb-2 group">
            <input
              type="radio"
              name="rating"
              checked={filters.minRating === rating}
              onChange={() =>
                onFilterChange("minRating", filters.minRating === rating ? undefined : rating)
              }
              className="accent-brand-pink"
            />
            <span className="flex items-center gap-1 text-sm text-gray-600 group-hover:text-brand-pink">
              {"⭐".repeat(rating)}
              <span className="text-xs">& above</span>
            </span>
          </label>
        ))}
      </FilterGroup>

      {/* Discount */}
      <FilterGroup title="Discount">
        <div className="space-y-2">
          {DISCOUNTS.map((disc) => (
            <label key={disc} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="discount"
                checked={filters.minDiscount === disc}
                onChange={() =>
                  onFilterChange("minDiscount", filters.minDiscount === disc ? undefined : disc)
                }
                className="accent-brand-pink"
              />
              <span className="text-sm text-gray-600 group-hover:text-brand-pink">
                {disc}% or more
              </span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* In Stock */}
      <FilterGroup title="Availability">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStock === true}
            onChange={() => onFilterChange("inStock", filters.inStock ? undefined : true)}
            className="accent-brand-pink"
          />
          <span className="text-sm text-gray-600">In Stock Only</span>
        </label>
      </FilterGroup>
    </aside>
  );
}
