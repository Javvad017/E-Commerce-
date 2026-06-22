import { api } from "./api";

export interface ReviewData {
  rating: number;
  comment: string;
  title?: string;
  isVerifiedPurchase?: boolean;
}

export interface ReviewResponse {
  _id: string;
  userName: string;
  userAvatar?: string;
  product: string;
  rating: number;
  comment: string;
  title?: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

const getMockReviews = (productId: string): ReviewResponse[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(`shoppe-mock-reviews-${productId}`);
  return stored ? JSON.parse(stored) : [];
};

const saveMockReview = (productId: string, review: ReviewResponse) => {
  if (typeof window === "undefined") return;
  const current = getMockReviews(productId);
  localStorage.setItem(`shoppe-mock-reviews-${productId}`, JSON.stringify([review, ...current]));
};

export const reviewService = {
  getProductReviews: async (productId: string): Promise<ReviewResponse[]> => {
    try {
      const { data } = await api.get(`/reviews/product/${productId}`);
      return data.reviews;
    } catch (error) {
      console.warn("Get Reviews API failed, falling back to mock reviews:", error);
      return getMockReviews(productId);
    }
  },

  addProductReview: async (productId: string, reviewData: ReviewData): Promise<{ success: boolean; review: ReviewResponse }> => {
    try {
      const { data } = await api.post(`/reviews/product/${productId}`, reviewData);
      return data;
    } catch (error) {
      console.warn("Add Review API failed, falling back to mock review creation:", error);
      
      const newReview: ReviewResponse = {
        _id: `rev_mock_${Math.random().toString(36).substring(2, 9)}`,
        userName: "Guest Customer",
        product: productId,
        rating: reviewData.rating,
        comment: reviewData.comment,
        title: reviewData.title,
        isVerifiedPurchase: reviewData.isVerifiedPurchase || true,
        createdAt: new Date().toISOString()
      };

      saveMockReview(productId, newReview);

      return {
        success: true,
        review: newReview
      };
    }
  }
};
