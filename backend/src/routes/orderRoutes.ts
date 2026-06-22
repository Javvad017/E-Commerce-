import express from "express";
import {
  createOrder,
  verifyRazorpayPayment,
  getOrderById,
  getMyOrders,
  getAdminOrders,
  updateOrderStatus
} from "../controllers/orderController";
import { protect } from "../middleware/auth";
import { adminOnly } from "../middleware/admin";

const router = express.Router();

router.use(protect); // protect all order routes

// User routes
router.post("/", createOrder);
router.post("/verify-payment", verifyRazorpayPayment);
router.get("/myorders", getMyOrders);
router.get("/:id", getOrderById);

// Admin-only routes
router.get("/admin/all", adminOnly, getAdminOrders);
router.put("/:id/status", adminOnly, updateOrderStatus);

export default router;
