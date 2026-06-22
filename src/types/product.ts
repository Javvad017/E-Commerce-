// ============================================================
// TypeScript Types — Product
// ============================================================

export interface ProductImage {
  url: string;
  alt?: string;
  publicId?: string;
}

export type ProductCategory = "men" | "women" | "kids" | "accessories";
export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "XXXL" | "28" | "30" | "32" | "34" | "36" | "38" | "40";

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: ProductCategory;
  subCategory?: string;
  brand: string;
  price: number;
  discountPrice: number;
  discountPercentage: number;
  images: string[];
  colors: string[];
  sizes: ProductSize[];
  stock: number;
  ratings: number;
  reviewsCount: number;
  tags: string[];
  isFeatured: boolean;
  isNew: boolean;
  isBestseller: boolean;
  specifications?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFilters {
  category?: ProductCategory;
  brand?: string[];
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  minRating?: number;
  minDiscount?: number;
  inStock?: boolean;
  sortBy?: "price_asc" | "price_desc" | "newest" | "rating" | "bestselling";
  search?: string;
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

export interface Review {
  _id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  productId: string;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}
