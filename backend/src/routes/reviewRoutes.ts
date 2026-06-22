import express from "express";
import {
  addProductReview,
  getProductReviews,
  deleteReview
} from "../controllers/reviewController";
import { protect } from "../middleware/auth";

const router = express.Router();

// Public routes
router.get("/product/:productId", getProductReviews);

// Protected routes
router.post("/product/:productId", protect, addProductReview);
router.delete("/:reviewId", protect, deleteReview);

export default router;
