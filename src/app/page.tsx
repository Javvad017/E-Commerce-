// ============================================================
// Page: Home — APARICHIT Fashion Homepage
// ============================================================

import type { Metadata } from "next";
import HeroBanner from "@/components/home/HeroBanner";
import CategoryGrid from "@/components/home/CategoryGrid";
import ProductSection from "@/components/home/ProductSection";
import OfferBanner from "@/components/home/OfferBanner";
import BrandStrip from "@/components/home/BrandStrip";
import {
  TRENDING_PRODUCTS,
  NEW_ARRIVALS,
  FEATURED_PRODUCTS,
  MENS_PRODUCTS,
  WOMENS_PRODUCTS,
  KIDS_PRODUCTS,
} from "@/lib/mockData";

export const metadata: Metadata = {
  title: "Shoppe — India's Premier Clothing Destination",
  description:
    "Shop the latest trends in men's, women's, and kids' clothing. 50,000+ styles. Free shipping. Easy returns. Shop Now!",
};

export default function HomePage() {
  return (
    <>
      {/* Hero Banner Carousel */}
      <HeroBanner />

      {/* Category Grid */}
      <CategoryGrid />

      {/* Brand Strip */}
      <BrandStrip />

      {/* Men's Collection */}
      <div className="bg-gray-50">
        <ProductSection
          title="Men's Collection"
          subtitle="Casual, formal, and everything in between"
          products={MENS_PRODUCTS}
          viewAllHref="/men"
          viewAllLabel="All Men's"
          columns={4}
        />
      </div>

      {/* Trending Products */}
      <ProductSection
        title="Trending Now"
        subtitle="Most loved by our fashion community"
        products={TRENDING_PRODUCTS}
        viewAllHref="/products?filter=trending"
        viewAllLabel="See All Trending"
        columns={4}
      />

      {/* Offer Banner */}
      <OfferBanner />

      {/* New Arrivals */}
      <ProductSection
        title="New Arrivals"
        subtitle="Fresh styles just dropped this week"
        products={NEW_ARRIVALS}
        viewAllHref="/products?filter=new"
        viewAllLabel="See All New Arrivals"
        columns={4}
      />

      {/* Women's Collection */}
      <ProductSection
        title="Women's Collection"
        subtitle="The latest in women's fashion"
        products={WOMENS_PRODUCTS}
        viewAllHref="/women"
        viewAllLabel="All Women's"
        columns={4}
      />

      {/* Kids' Collection */}
      <div className="bg-gray-50">
        <ProductSection
          title="Kids' World"
          subtitle="Bright, bold, and made to play in"
          products={KIDS_PRODUCTS}
          viewAllHref="/kids"
          viewAllLabel="All Kids'"
          columns={4}
        />
      </div>

      {/* Featured / Best Sellers */}
      <ProductSection
        title="Best Sellers"
        subtitle="Our customers' all-time favourites"
        products={FEATURED_PRODUCTS}
        viewAllHref="/products?filter=bestselling"
        viewAllLabel="View All Best Sellers"
        columns={4}
      />

      {/* App Download Banner */}
      <section className="py-12 bg-brand-charcoal overflow-hidden relative">
        <div className="container-app relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
            <div className="flex-1">
              <p className="text-brand-pink text-sm font-semibold uppercase tracking-widest mb-3">
                📱 Download Our App
              </p>
              <h2 className="font-serif text-white text-3xl font-bold mb-3">
                Get 15% Extra OFF<br />on the App!
              </h2>
              <p className="text-gray-400 text-sm mb-6 max-w-md">
                Shop faster, get exclusive app-only deals, and track your orders in real time.
              </p>
              <div className="flex gap-3 justify-center md:justify-start">
                <button className="flex items-center gap-2 bg-white text-gray-900 px-5 py-3 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-colors">
                  <span className="text-xl">🍎</span>
                  App Store
                </button>
                <button className="flex items-center gap-2 bg-white text-gray-900 px-5 py-3 rounded-xl font-semibold text-sm hover:bg-gray-100 transition-colors">
                  <span className="text-xl">▶</span>
                  Google Play
                </button>
              </div>
            </div>
            <div className="text-center">
              <div className="inline-flex flex-col items-center justify-center w-48 h-48 bg-white rounded-3xl shadow-2xl p-4">
                <div className="w-32 h-32 bg-gray-100 rounded-2xl flex items-center justify-center mb-2">
                  <div className="text-4xl">📱</div>
                </div>
                <p className="text-xs text-gray-500 font-medium">Scan to download</p>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative circles */}
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-brand-pink/10 rounded-full" />
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-brand-pink/5 rounded-full" />
      </section>
    </>
  );
}
