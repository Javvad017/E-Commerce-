"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const orderController_1 = require("../controllers/orderController");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const router = express_1.default.Router();
router.use(auth_1.protect); // protect all order routes
// User routes
router.post("/", orderController_1.createOrder);
router.post("/verify-payment", orderController_1.verifyRazorpayPayment);
router.get("/myorders", orderController_1.getMyOrders);
router.get("/:id", orderController_1.getOrderById);
// Admin-only routes
router.get("/admin/all", admin_1.adminOnly, orderController_1.getAdminOrders);
router.put("/:id/status", admin_1.adminOnly, orderController_1.updateOrderStatus);
exports.default = router;
