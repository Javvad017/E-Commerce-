import express from "express";
import {
  validateCoupon,
  createCoupon,
  getCoupons,
  deleteCoupon
} from "../controllers/couponController";
import { protect } from "../middleware/auth";
import { adminOnly } from "../middleware/admin";

const router = express.Router();

// Protected validation route
router.post("/validate", protect, validateCoupon);

// Admin-only CRUD routes
router.post("/", protect, adminOnly, createCoupon);
router.get("/", protect, adminOnly, getCoupons);
router.delete("/:id", protect, adminOnly, deleteCoupon);

export default router;
