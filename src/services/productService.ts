import { api } from "./api";
import type { Product, ProductFilters, ProductListResponse } from "@/types/product";
import { MOCK_PRODUCTS } from "@/lib/mockData";

export const productService = {
  getProducts: async (filters: ProductFilters = {}): Promise<ProductListResponse> => {
    try {
      // Build query string
      const params = new URLSearchParams();
      if (filters.category) params.append("category", filters.category);
      if (filters.search) params.append("search", filters.search);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);
      if (filters.minPrice) params.append("minPrice", String(filters.minPrice));
      if (filters.maxPrice) params.append("maxPrice", String(filters.maxPrice));
      if (filters.inStock) params.append("inStock", "true");
      if (filters.minDiscount) params.append("minDiscount", String(filters.minDiscount));
      if (filters.minRating) params.append("minRating", String(filters.minRating));
      
      if (filters.brand?.length) params.append("brand", filters.brand.join(","));
      if (filters.sizes?.length) params.append("sizes", filters.sizes.join(","));
      if (filters.colors?.length) params.append("colors", filters.colors.join(","));
      
      if (filters.page) params.append("page", String(filters.page));
      if (filters.limit) params.append("limit", String(filters.limit));

      const { data } = await api.get(`/products?${params.toString()}`);
      return data;
    } catch (error) {
      console.warn("Product API failed, falling back to mock data:", error);
      
      // Implement filtering in mock data as fallback
      let result = [...MOCK_PRODUCTS];

      if (filters.category) {
        result = result.filter(p => p.category === filters.category);
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.brand.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
        );
      }
      if (filters.brand?.length) {
        result = result.filter(p => filters.brand!.includes(p.brand));
      }
      if (filters.sizes?.length) {
        result = result.filter(p => p.sizes.some(s => filters.sizes!.includes(s)));
      }
      if (filters.colors?.length) {
        result = result.filter(p => p.colors.some(c => filters.colors!.includes(c)));
      }
      if (filters.minPrice) {
        result = result.filter(p => p.discountPrice >= filters.minPrice!);
      }
      if (filters.maxPrice) {
        result = result.filter(p => p.discountPrice <= filters.maxPrice!);
      }

      // Sort
      if (filters.sortBy) {
        if (filters.sortBy === "price_asc") result.sort((a, b) => a.discountPrice - b.discountPrice);
        else if (filters.sortBy === "price_desc") result.sort((a, b) => b.discountPrice - a.discountPrice);
        else if (filters.sortBy === "rating") result.sort((a, b) => b.ratings - a.ratings);
        else if (filters.sortBy === "bestselling") result.sort((a, b) => b.reviewsCount - a.reviewsCount);
      }

      const limit = filters.limit || 12;
      const page = filters.page || 1;
      const total = result.length;
      const paginated = result.slice((page - 1) * limit, page * limit);

      return {
        products: paginated,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit
      };
    }
  },

  getProductBySlug: async (slug: string): Promise<Product> => {
    try {
      const { data } = await api.get(`/products/${slug}`);
      return data.product;
    } catch (error) {
      console.warn(`Product detail API failed for slug ${slug}, falling back to mock data:`, error);
      const product = MOCK_PRODUCTS.find(p => p.slug === slug);
      if (!product) throw new Error("Product not found");
      return product;
    }
  },

  getBrands: async (category?: string): Promise<string[]> => {
    try {
      const { data } = await api.get(`/products/brands${category ? `?category=${category}` : ""}`);
      return data.brands;
    } catch (error) {
      console.warn("Brands API failed, falling back to mock brands:", error);
      const filtered = category ? MOCK_PRODUCTS.filter(p => p.category === category) : MOCK_PRODUCTS;
      const distinct = Array.from(new Set(filtered.map(p => p.brand)));
      return distinct;
    }
  },

  getSearchSuggestions: async (q: string): Promise<any[]> => {
    try {
      const { data } = await api.get(`/products/suggestions?q=${encodeURIComponent(q)}`);
      return data.suggestions;
    } catch (error) {
      console.warn("Search suggestions API failed, falling back to mock suggestions:", error);
      if (!q.trim()) return [];
      const regex = new RegExp(q, "i");
      return MOCK_PRODUCTS.filter(p => regex.test(p.name) || regex.test(p.brand))
        .slice(0, 8)
        .map(p => ({
          text: p.name,
          brand: p.brand,
          category: p.category,
          slug: p.slug
        }));
    }
  }
};
