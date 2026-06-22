// ============================================================
// Page: Product Detail — [slug]
// Next.js 16: params is a Promise, must await
// ============================================================

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MOCK_PRODUCTS } from "@/lib/mockData";
import ProductDetailClient from "./_components/ProductDetailClient";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4000";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found | Shoppe" };

  const canonicalUrl = `${BASE_URL}/products/${slug}`;

  return {
    title: `${product.name} — ${product.brand} | Shoppe`,
    description: product.description.slice(0, 160),
    keywords: [...(product.tags || []), product.brand, product.category, "Shoppe"].join(", "),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Shoppe",
      title: `${product.name} — ${product.brand}`,
      description: product.description.slice(0, 200),
      images: product.images[0]
        ? [{ url: product.images[0], width: 800, height: 800, alt: product.name }]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${product.brand}`,
      description: product.description.slice(0, 200),
      images: product.images[0] ? [product.images[0]] : [],
    },
  };
}

export async function generateStaticParams() {
  return MOCK_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = MOCK_PRODUCTS.filter(
    (p) => p._id !== product._id && p.category === product.category
  ).slice(0, 4);

  // JSON-LD structured data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    sku: product._id,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.discountPrice,
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Shoppe",
      },
      url: `${BASE_URL}/products/${slug}`,
    },
    aggregateRating:
      product.reviewsCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.ratings,
            reviewCount: product.reviewsCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };

  return (
    <>
      {/* JSON-LD Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}
