import express from "express";
import { body, validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";
import {
  register,
  login,
  googleLogin,
  verifyOTP,
  resendOTP,
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/authController";
import { protect } from "../middleware/auth";

const router = express.Router();

// ── Validation middleware helper ──────────────────────────────
const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.type, msg: e.msg })),
    });
    return;
  }
  next();
};

// ── Validation rule sets ──────────────────────────────────────
const registerRules = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2, max: 60 }).withMessage("Name must be 2-60 characters"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
    .matches(/[A-Za-z]/).withMessage("Password must contain at least one letter")
    .matches(/[0-9]/).withMessage("Password must contain at least one number"),
  body("phone")
    .optional()
    .matches(/^[6-9]\d{9}$/).withMessage("Please enter a valid 10-digit Indian mobile number"),
];

const loginRules = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty().withMessage("Password is required"),
];

const otpRules = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("otp")
    .optional()
    .isLength({ min: 6, max: 6 }).withMessage("OTP must be exactly 6 digits")
    .isNumeric().withMessage("OTP must be numeric"),
];

// ── Public routes (with validation) ──────────────────────────
router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
router.post("/google-login", googleLogin);
router.post("/verify-otp", otpRules, validate, verifyOTP);
router.post("/resend-otp", otpRules, validate, resendOTP);

// ── Protected routes ──────────────────────────────────────────
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/profile/address", protect, addAddress);
router.put("/profile/address/:addressId", protect, updateAddress);
router.delete("/profile/address/:addressId", protect, deleteAddress);

export default router;
