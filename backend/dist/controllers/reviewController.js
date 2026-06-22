"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReview = exports.getProductReviews = exports.addProductReview = void 0;
const Review_1 = require("../models/Review");
const Product_1 = require("../models/Product");
// Helper function to recalculate product rating average
const updateProductRating = async (productId) => {
    const reviews = await Review_1.Review.find({ product: productId });
    const reviewsCount = reviews.length;
    const ratings = reviewsCount > 0
        ? Number((reviews.reduce((acc, item) => item.rating + acc, 0) / reviewsCount).toFixed(2))
        : 5; // Default rating if no reviews
    await Product_1.Product.findByIdAndUpdate(productId, {
        ratings,
        reviewsCount
    });
};
const addProductReview = async (req, res) => {
    try {
        const { rating, comment, title, images, isVerifiedPurchase } = req.body;
        const { productId } = req.params;
        const product = await Product_1.Product.findById(productId);
        if (!product) {
            res.status(404).json({ success: false, message: "Product not found" });
            return;
        }
        // Check if user has already reviewed the product
        const alreadyReviewed = await Review_1.Review.findOne({
            user: req.user?._id,
            product: productId
        });
        if (alreadyReviewed) {
            res.status(400).json({ success: false, message: "Product already reviewed by this user" });
            return;
        }
        const review = await Review_1.Review.create({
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
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.addProductReview = addProductReview;
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const reviews = await Review_1.Review.find({ product: productId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, reviews });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getProductReviews = getProductReviews;
const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const review = await Review_1.Review.findById(reviewId);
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
        await Review_1.Review.findByIdAndDelete(reviewId);
        // Recalculate average rating
        await updateProductRating(productId);
        res.status(200).json({ success: true, message: "Review deleted successfully" });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteReview = deleteReview;
