import express from "express";
import {
  getProducts,
  getProductBySlug,
  getBrands,
  getSearchSuggestions,
  createProduct,
  updateProduct,
  deleteProduct
} from "../controllers/productController";
import { protect } from "../middleware/auth";
import { adminOnly } from "../middleware/admin";

const router = express.Router();

// Public routes
router.get("/", getProducts);
router.get("/brands", getBrands);
router.get("/suggestions", getSearchSuggestions);
router.get("/:slug", getProductBySlug);

// Admin-only routes
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
