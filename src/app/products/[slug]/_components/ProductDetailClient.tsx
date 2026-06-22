"use client";

// ============================================================
// Client Component: ProductDetailClient
// Full product detail UI
// ============================================================

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Zap,
  ChevronRight,
  Truck,
  RotateCcw,
  Shield,
  Share2,
  Tag,
  Star,
  CheckCircle,
  X,
  MessageSquare,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useAuthStore } from "@/store/authStore";
import { reviewService } from "@/services/reviewService";
import ProductImageGallery from "@/components/product/ProductImageGallery";
import RatingStars from "@/components/product/RatingStars";
import ProductSection from "@/components/home/ProductSection";
import { formatPrice, getColorHex, getEstimatedDelivery } from "@/lib/utils";
import type { Product } from "@/types/product";
import toast from "react-hot-toast";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

// Mock reviews
const MOCK_REVIEWS = [
  {
    id: "1",
    userName: "Rahul S.",
    rating: 5,
    comment: "Absolutely love this! Great quality and fits perfectly. The fabric is soft and comfortable. Highly recommend!",
    isVerifiedPurchase: true,
    createdAt: "2024-02-15",
    helpfulCount: 24,
  },
  {
    id: "2",
    userName: "Priya M.",
    rating: 4,
    comment: "Good product, delivery was fast. Color is exactly as shown in pictures. Sizing runs a bit large, so size down.",
    isVerifiedPurchase: true,
    createdAt: "2024-01-28",
    helpfulCount: 12,
  },
  {
    id: "3",
    userName: "Amit K.",
    rating: 5,
    comment: "Excellent quality for the price. I've bought 3 of these already. Shoppe never disappoints!",
    isVerifiedPurchase: false,
    createdAt: "2024-03-01",
    helpfulCount: 8,
  },
];

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "reviews">("description");

  // Reviews states
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: "",
    comment: ""
  });

  // Load reviews on mount
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const data = await reviewService.getProductReviews(product._id);
        // Combine with MOCK_REVIEWS so there's always something to show
        const combined = [...data, ...MOCK_REVIEWS.map(r => ({
          _id: r.id,
          userName: r.userName,
          rating: r.rating,
          comment: r.comment,
          title: "",
          isVerifiedPurchase: r.isVerifiedPurchase,
          createdAt: new Date(r.createdAt).toISOString()
        }))];
        
        // Remove duplicates
        const unique = combined.filter((v, i, a) => a.findIndex(t => t._id === v._id) === i);
        setReviews(unique);
      } catch (err) {
        console.error("Failed to load reviews", err);
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [product._id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please sign in to write a review");
      return;
    }
    if (!newReview.comment.trim()) {
      toast.error("Review comment is required");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await reviewService.addProductReview(product._id, {
        rating: newReview.rating,
        comment: newReview.comment,
        title: newReview.title,
        isVerifiedPurchase: true
      });
      if (res.success) {
        setReviews(prev => [res.review, ...prev]);
        setNewReview({ rating: 5, title: "", comment: "" });
        setShowWriteReview(false);
        toast.success("Review submitted successfully!");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const { addToCart, isInCart } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  const wishlisted = isWishlisted(product._id);
  const inCart = isInCart(product._id);

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }
    addToCart(product, selectedSize, selectedColor, quantity);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }
    addToCart(product, selectedSize, selectedColor, quantity);
    // Navigate to checkout
    window.location.href = "/checkout";
  };

  const checkPincode = () => {
    if (pincode.length === 6) {
      setPincodeResult(
        `✅ Delivery available by ${getEstimatedDelivery()}. Free delivery on this order!`
      );
    } else {
      toast.error("Please enter a valid 6-digit pincode");
    }
  };

  const savings = product.price - product.discountPrice;

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-gray-100">
        <div className="container-app py-3">
          <nav className="flex items-center gap-2 text-xs text-gray-400">
            <Link href="/" className="hover:text-brand-pink">Home</Link>
            <ChevronRight size={12} />
            <Link href="/products" className="hover:text-brand-pink">Products</Link>
            <ChevronRight size={12} />
            <Link href={`/${product.category}`} className="hover:text-brand-pink capitalize">
              {product.category}
            </Link>
            <ChevronRight size={12} />
            <span className="text-gray-600 truncate max-w-[200px]">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-app py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">
          {/* Left: Image Gallery */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Right: Product Info */}
          <div>
            {/* Brand & Title */}
            <div className="mb-4">
              <Link
                href={`/products?brand=${product.brand}`}
                className="text-sm font-bold text-gray-500 hover:text-brand-pink uppercase tracking-widest"
              >
                {product.brand}
              </Link>
              <h1 className="text-2xl font-bold text-gray-800 mt-1 leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <RatingStars
                rating={product.ratings}
                count={product.reviewsCount}
                size="md"
                showBadge
              />
              <span className="text-xs text-gray-400">|</span>
              <span className="text-sm text-green-600 font-medium">
                {product.stock > 10
                  ? `In Stock (${product.stock} left)`
                  : product.stock > 0
                  ? `Only ${product.stock} left!`
                  : "Out of Stock"}
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-1">
              <span className="text-3xl font-bold text-gray-800">
                {formatPrice(product.discountPrice)}
              </span>
              {product.discountPrice < product.price && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-lg font-bold text-orange-500">
                    {product.discountPercentage}% OFF
                  </span>
                </>
              )}
            </div>
            {savings > 0 && (
              <p className="text-sm text-green-600 font-medium mb-4">
                You save {formatPrice(savings)} on this order!
              </p>
            )}

            <hr className="divider" />

            {/* Color Selection */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-gray-700">
                  Color: <span className="text-gray-500 font-normal">{selectedColor}</span>
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => {
                  const hex = getColorHex(color);
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`w-9 h-9 rounded-full border-3 transition-all hover:scale-110 ${
                        selectedColor === color
                          ? "border-brand-charcoal ring-2 ring-brand-charcoal ring-offset-2"
                          : "border-gray-200"
                      }`}
                      style={{ background: hex }}
                      aria-label={color}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-gray-700">
                  Size: <span className="text-gray-500 font-normal">{selectedSize || "Not selected"}</span>
                </p>
                <button className="text-xs text-brand-pink hover:underline font-medium">
                  Size Guide
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] h-10 px-3 rounded-md border-2 text-sm font-semibold transition-all ${
                      selectedSize === size
                        ? "border-brand-charcoal bg-brand-charcoal text-white"
                        : "border-gray-200 text-gray-600 hover:border-gray-400"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {!selectedSize && (
                <p className="text-xs text-orange-500 mt-2">⚠ Please select a size</p>
              )}
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <p className="text-sm font-semibold text-gray-700 mb-3">Quantity</p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center text-lg font-medium hover:border-brand-pink hover:text-brand-pink transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                  className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center text-lg font-medium hover:border-brand-pink hover:text-brand-pink transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-lg border-2 border-brand-charcoal text-brand-charcoal font-bold text-sm hover:bg-brand-charcoal hover:text-white transition-all duration-200"
              >
                <ShoppingBag size={18} />
                {inCart ? "Add More" : "Add to Cart"}
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-lg bg-brand-pink text-white font-bold text-sm hover:bg-brand-pink-dark transition-colors shadow-lg shadow-pink-200"
              >
                <Zap size={18} />
                Buy Now
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => toggleWishlist(product)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-pink transition-colors"
              >
                <Heart
                  size={18}
                  className={wishlisted ? "fill-brand-pink text-brand-pink" : ""}
                />
                {wishlisted ? "Wishlisted" : "Add to Wishlist"}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Link copied!");
                }}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-pink transition-colors"
              >
                <Share2 size={18} /> Share
              </button>
            </div>

            <hr className="divider" />

            {/* Delivery Check */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-3">
                <Truck size={16} className="text-brand-pink" />
                <span className="text-sm font-semibold text-gray-700">Check Delivery</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Pincode"
                  value={pincode}
                  maxLength={6}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:border-brand-pink outline-none"
                />
                <button
                  onClick={checkPincode}
                  className="px-4 py-2.5 border border-brand-pink text-brand-pink text-sm font-semibold rounded-lg hover:bg-pink-50 transition-colors"
                >
                  Check
                </button>
              </div>
              {pincodeResult && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-green-600 mt-2"
                >
                  {pincodeResult}
                </motion.p>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: RotateCcw, title: "30 Day Returns", desc: "Easy & free" },
                { icon: Shield, title: "Genuine Product", desc: "100% authentic" },
                { icon: Tag, title: "Best Price", desc: "Guaranteed" },
              ].map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex flex-col items-center text-center p-3 bg-gray-50 rounded-xl"
                >
                  <Icon size={20} className="text-brand-pink mb-1.5" />
                  <span className="text-xs font-semibold text-gray-700">{title}</span>
                  <span className="text-xs text-gray-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: Description, Specs, Reviews */}
        <div className="mt-12">
          <div className="flex gap-0 border-b border-gray-200 mb-6 overflow-x-auto">
            {(["description", "specs", "reviews"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-semibold capitalize whitespace-nowrap border-b-2 transition-colors shrink-0 ${
                  activeTab === tab
                    ? "border-brand-pink text-brand-pink"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab === "reviews" ? `Reviews (${product.reviewsCount})` : tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "description" && (
                <div className="max-w-2xl">
                  <p className="text-gray-600 leading-relaxed">{product.description}</p>
                  {product.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <Link
                          key={tag}
                          href={`/products?search=${tag}`}
                          className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-pink-50 hover:text-brand-pink transition-colors"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "specs" && (
                <div className="max-w-lg">
                  {product.specifications ? (
                    <table className="w-full">
                      <tbody>
                        {Object.entries(product.specifications).map(([key, value]) => (
                          <tr key={key} className="border-b border-gray-100">
                            <td className="py-3 pr-6 text-sm font-medium text-gray-500 w-1/3">
                              {key}
                            </td>
                            <td className="py-3 text-sm text-gray-800">{value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-gray-400 text-sm">No specifications available.</p>
                  )}
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="max-w-2xl space-y-8">
                  {/* Overall Rating & Write Review Button */}
                  <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center bg-gray-50 rounded-2xl p-6 border border-gray-100">
                    <div className="flex items-center gap-6">
                      <div className="text-center shrink-0">
                        <div className="text-5xl font-bold text-gray-800">{product.ratings.toFixed(1)}</div>
                        <RatingStars rating={product.ratings} size="md" showCount={false} className="justify-center mt-1" />
                        <p className="text-xs text-gray-400 mt-1">{reviews.length} reviews</p>
                      </div>
                      <div className="hidden sm:block h-12 w-px bg-gray-200" />
                      <div className="hidden sm:block flex-1 min-w-[150px]">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const starCount = reviews.filter((r) => Math.round(r.rating) === star).length;
                          const pct = reviews.length > 0 ? (starCount / reviews.length) * 100 : 0;
                          return (
                            <div key={star} className="flex items-center gap-2 mb-1 last:mb-0">
                              <span className="text-xs text-gray-500 w-3">{star}</span>
                              <Star size={10} className="fill-yellow-400 text-yellow-400 shrink-0" />
                              <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        if (!isAuthenticated) {
                          toast.error("Please sign in to write a review");
                          router.push(`/auth/login?redirect=/products/${product.slug}`);
                          return;
                        }
                        setShowWriteReview(true);
                      }}
                      className="btn btn-secondary flex items-center gap-1.5 px-6 py-3 text-xs uppercase font-bold tracking-wider rounded-xl shrink-0"
                    >
                      <MessageSquare size={13} /> Write a Review
                    </button>
                  </div>

                  {/* Write a Review Modal */}
                  <AnimatePresence>
                    {showWriteReview && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-black/55 backdrop-blur-sm"
                          onClick={() => setShowWriteReview(false)}
                        />
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: 12 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 12 }}
                          className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 md:p-8 z-10 border border-gray-150"
                        >
                          <div className="flex justify-between items-center mb-6">
                            <h3 className="font-serif text-2xl font-semibold text-gray-800">Write Product Review</h3>
                            <button
                              onClick={() => setShowWriteReview(false)}
                              className="p-1 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
                            >
                              <X size={18} />
                            </button>
                          </div>

                          <form onSubmit={handleReviewSubmit} className="space-y-4">
                            {/* Star Selection */}
                            <div>
                              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Rating</label>
                              <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                                    className="p-1 transition-transform hover:scale-110"
                                  >
                                    <Star
                                      size={26}
                                      className={star <= newReview.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-100 text-gray-200"}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Title */}
                            <div>
                              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Review Title (Optional)</label>
                              <input
                                type="text"
                                value={newReview.title}
                                onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Summarize your experience"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                              />
                            </div>

                            {/* Comment */}
                            <div>
                              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Review Details</label>
                              <textarea
                                value={newReview.comment}
                                onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                                placeholder="What did you like or dislike? How is the fitting?"
                                required
                                rows={4}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800 resize-none"
                              />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-2">
                              <button
                                type="submit"
                                disabled={isSubmittingReview}
                                className="flex-1 py-3 bg-brand-charcoal hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors disabled:opacity-50"
                              >
                                {isSubmittingReview ? "Submitting..." : "Submit Review"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowWriteReview(false)}
                                className="px-5 py-3 border border-gray-200 hover:bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>

                  {/* Review List */}
                  {reviewsLoading ? (
                    <div className="space-y-4">
                      <div className="skeleton h-16 w-full rounded-2xl" />
                      <div className="skeleton h-16 w-full rounded-2xl" />
                    </div>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-gray-200 rounded-2xl text-gray-400">
                      <MessageSquare size={30} className="mx-auto mb-2 text-gray-300" />
                      <p className="text-sm font-semibold">No reviews yet.</p>
                      <p className="text-xs mt-1">Be the first to review this product!</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {reviews.map((review) => (
                        <div key={review._id} className="border-b border-gray-100 pb-6 last:border-0">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-brand-pink/10 flex items-center justify-center font-bold text-brand-pink shrink-0 text-sm">
                                {review.userName?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800">
                                  {review.userName}
                                </p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <RatingStars rating={review.rating} size="sm" showCount={false} />
                                  {review.isVerifiedPurchase && (
                                    <span className="flex items-center gap-1 text-[10px] text-green-600 font-bold bg-green-50 border border-green-150 px-2 py-0.5 rounded-full">
                                      <CheckCircle size={10} /> Verified Purchase
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                          </div>
                          {review.title && (
                            <h5 className="text-sm font-bold text-gray-800 mb-1">{review.title}</h5>
                          )}
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {review.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <ProductSection
              title="Similar Products"
              subtitle="You might also like these"
              products={relatedProducts}
              viewAllHref={`/${product.category}`}
              columns={4}
            />
          </div>
        )}
      </div>
    </div>
  );
}
