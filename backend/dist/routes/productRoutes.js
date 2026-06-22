"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const productController_1 = require("../controllers/productController");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const router = express_1.default.Router();
// Public routes
router.get("/", productController_1.getProducts);
router.get("/brands", productController_1.getBrands);
router.get("/suggestions", productController_1.getSearchSuggestions);
router.get("/:slug", productController_1.getProductBySlug);
// Admin-only routes
router.post("/", auth_1.protect, admin_1.adminOnly, productController_1.createProduct);
router.put("/:id", auth_1.protect, admin_1.adminOnly, productController_1.updateProduct);
router.delete("/:id", auth_1.protect, admin_1.adminOnly, productController_1.deleteProduct);
exports.default = router;
