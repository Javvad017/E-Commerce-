"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const reviewController_1 = require("../controllers/reviewController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Public routes
router.get("/product/:productId", reviewController_1.getProductReviews);
// Protected routes
router.post("/product/:productId", auth_1.protect, reviewController_1.addProductReview);
router.delete("/:reviewId", auth_1.protect, reviewController_1.deleteReview);
exports.default = router;
