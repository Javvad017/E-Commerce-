import { Request, Response } from "express";
import { Review } from "../models/Review";
import { Product } from "../models/Product";
import { AuthRequest } from "../middleware/auth";

// Helper function to recalculate product rating average
const updateProductRating = async (productId: string): Promise<void> => {
  const reviews = await Review.find({ product: productId });
  const reviewsCount = reviews.length;
  const ratings = reviewsCount > 0 
    ? Number((reviews.reduce((acc, item) => item.rating + acc, 0) / reviewsCount).toFixed(2))
    : 5; // Default rating if no reviews

  await Product.findByIdAndUpdate(productId, {
    ratings,
    reviewsCount
  });
};

export const addProductReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rating, comment, title, images, isVerifiedPurchase } = req.body;
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    // Check if user has already reviewed the product
    const alreadyReviewed = await Review.findOne({
      user: req.user?._id,
      product: productId
    });

    if (alreadyReviewed) {
      res.status(400).json({ success: false, message: "Product already reviewed by this user" });
      return;
    }

    const review = await Review.create({
      user: req.user?._id,
      userName: req.user?.name || "Anonymous",
      userAvatar: req.user?.avatar,
      product: productId,
      rating: Number(rating),
      comment,
      title,
      images: images || [],
      isVerifiedPurchase: isVerifiedPurchase || false
    });

    // Recalculate average rating
    await updateProductRating(productId);

    res.status(201).json({ success: true, review });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductReviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const reviews = await Review.find({ product: productId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, reviews });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review) {
      res.status(404).json({ success: false, message: "Review not found" });
      return;
    }

    // Only review author or admin can delete
    if (review.user.toString() !== req.user?._id.toString() && req.user?.role !== "admin") {
      res.status(403).json({ success: false, message: "Access denied" });
      return;
    }

    const productId = review.product.toString();
    await Review.findByIdAndDelete(reviewId);

    // Recalculate average rating
    await updateProductRating(productId);

    res.status(200).json({ success: true, message: "Review deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
