"use client";

// ============================================================
// Page: Products — Product Listing with Filters
// ============================================================

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Grid2X2, List, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ProductCard from "@/components/product/ProductCard";
import FilterSidebar from "@/components/product/FilterSidebar";
import { MOCK_PRODUCTS } from "@/lib/mockData";
import type { ProductFilters } from "@/types/product";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Customer Rating" },
  { value: "bestselling", label: "Best Selling" },
];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || undefined;
  const initialFilter = searchParams.get("filter") || undefined;

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<ProductFilters["sortBy"]>("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [filters, setFilters] = useState<ProductFilters>({
    category: initialCategory as ProductFilters["category"],
    search: initialSearch,
  });

  const handleFilterChange = (key: keyof ProductFilters, value: unknown) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters({ search: initialSearch });
    setSortBy("newest");
  };

  // Filter + Sort Products
  const filteredProducts = useMemo(() => {
    let result = [...MOCK_PRODUCTS];

    // Filter by initial filter param
    if (initialFilter === "new") result = result.filter((p) => p.isNew);
    if (initialFilter === "sale") result = result.filter((p) => p.discountPercentage >= 20);
    if (initialFilter === "trending" || initialFilter === "bestselling")
      result = result.filter((p) => p.isBestseller);

    // Apply filters
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (filters.category) result = result.filter((p) => p.category === filters.category);
    if (filters.brand?.length)
      result = result.filter((p) => filters.brand!.includes(p.brand));
    if (filters.minPrice !== undefined)
      result = result.filter((p) => p.discountPrice >= filters.minPrice!);
    if (filters.maxPrice !== undefined)
      result = result.filter((p) => p.discountPrice <= filters.maxPrice!);
    if (filters.sizes?.length)
      result = result.filter((p) => p.sizes.some((s) => filters.sizes!.includes(s)));
    if (filters.colors?.length)
      result = result.filter((p) => p.colors.some((c) => filters.colors!.includes(c)));
    if (filters.minRating !== undefined)
      result = result.filter((p) => p.ratings >= filters.minRating!);
    if (filters.minDiscount !== undefined)
      result = result.filter((p) => p.discountPercentage >= filters.minDiscount!);
    if (filters.inStock) result = result.filter((p) => p.stock > 0);

    // Sort
    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => a.discountPrice - b.discountPrice);
        break;
      case "price_desc":
        result.sort((a, b) => b.discountPrice - a.discountPrice);
        break;
      case "rating":
        result.sort((a, b) => b.ratings - a.ratings);
        break;
      case "bestselling":
        result.sort((a, b) => b.reviewsCount - a.reviewsCount);
        break;
      default:
        result.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }

    return result;
  }, [filters, sortBy, initialFilter]);

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)
  ).length;

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label || "Sort By";

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-100">
        <div className="container-app py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {filters.search ? `Results for "${filters.search}"` : "All Products"}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {filteredProducts.length} products found
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Filter Toggle (mobile) */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:border-brand-pink hover:text-brand-pink transition-colors"
              >
                <SlidersHorizontal size={16} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 bg-brand-pink text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:border-brand-pink hover:text-brand-pink transition-colors"
                >
                  {currentSortLabel}
                  <ChevronDown size={14} />
                </button>
                <AnimatePresence>
                  {showSortDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-30 min-w-[200px]"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            setSortBy(opt.value as ProductFilters["sortBy"]);
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                            sortBy === opt.value
                              ? "text-brand-pink bg-pink-50 font-semibold"
                              : "text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* View Mode */}
              <div className="hidden md:flex border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2.5 ${viewMode === "grid" ? "bg-brand-pink text-white" : "text-gray-500 hover:bg-gray-50"}`}
                  aria-label="Grid view"
                >
                  <Grid2X2 size={16} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2.5 ${viewMode === "list" ? "bg-brand-pink text-white" : "text-gray-500 hover:bg-gray-50"}`}
                  aria-label="List view"
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Tags */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {filters.category && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-brand-pink text-xs font-medium rounded-full border border-pink-200">
                  {filters.category}
                  <button onClick={() => handleFilterChange("category", undefined)}>
                    <X size={10} />
                  </button>
                </span>
              )}
              {(filters.brand || []).map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-brand-pink text-xs font-medium rounded-full border border-pink-200"
                >
                  {b}
                  <button
                    onClick={() =>
                      handleFilterChange(
                        "brand",
                        (filters.brand || []).filter((x) => x !== b)
                      )
                    }
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container-app py-6">
        <div className="flex gap-6">
          {/* Sidebar — Desktop */}
          <div className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24">
              <FilterSidebar
                filters={filters}
                onFilterChange={handleFilterChange}
                onReset={handleReset}
              />
            </div>
          </div>

          {/* Mobile Sidebar Overlay */}
          <AnimatePresence>
            {showFilters && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                  onClick={() => setShowFilters(false)}
                />
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "tween" }}
                  className="fixed left-0 top-0 bottom-0 w-80 bg-white z-50 overflow-y-auto shadow-2xl lg:hidden"
                >
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-bold">Filters</h2>
                    <button onClick={() => setShowFilters(false)} className="p-2 hover:bg-gray-100 rounded-full">
                      <X size={18} />
                    </button>
                  </div>
                  <div className="p-4">
                    <FilterSidebar
                      filters={filters}
                      onFilterChange={handleFilterChange}
                      onReset={handleReset}
                    />
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No products found</h3>
                <p className="text-gray-500 text-sm mb-6">
                  Try adjusting your filters or search term
                </p>
                <button
                  onClick={handleReset}
                  className="btn btn-primary text-sm"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04, duration: 0.3 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
