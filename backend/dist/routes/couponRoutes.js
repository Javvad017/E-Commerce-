"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const couponController_1 = require("../controllers/couponController");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const router = express_1.default.Router();
// Protected validation route
router.post("/validate", auth_1.protect, couponController_1.validateCoupon);
// Admin-only CRUD routes
router.post("/", auth_1.protect, admin_1.adminOnly, couponController_1.createCoupon);
router.get("/", auth_1.protect, admin_1.adminOnly, couponController_1.getCoupons);
router.delete("/:id", auth_1.protect, admin_1.adminOnly, couponController_1.deleteCoupon);
exports.default = router;
