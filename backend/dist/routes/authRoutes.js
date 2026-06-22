"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Public routes
router.post("/register", authController_1.register);
router.post("/login", authController_1.login);
router.post("/google-login", authController_1.googleLogin);
router.post("/verify-otp", authController_1.verifyOTP);
router.post("/resend-otp", authController_1.resendOTP);
// Protected routes
router.get("/profile", auth_1.protect, authController_1.getProfile);
router.put("/profile", auth_1.protect, authController_1.updateProfile);
router.post("/profile/address", auth_1.protect, authController_1.addAddress);
router.put("/profile/address/:addressId", auth_1.protect, authController_1.updateAddress);
router.delete("/profile/address/:addressId", auth_1.protect, authController_1.deleteAddress);
exports.default = router;
