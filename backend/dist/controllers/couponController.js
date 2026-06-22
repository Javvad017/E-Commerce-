"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCoupon = exports.getCoupons = exports.createCoupon = exports.validateCoupon = void 0;
const Coupon_1 = require("../models/Coupon");
const validateCoupon = async (req, res) => {
    try {
        const { code, orderAmount } = req.body;
        const coupon = await Coupon_1.Coupon.findOne({ code: code.toUpperCase() });
        if (!coupon) {
            res.status(404).json({ success: false, message: "Coupon code not found" });
            return;
        }
        if (!coupon.isActive) {
            res.status(400).json({ success: false, message: "Coupon code is inactive" });
            return;
        }
        if (coupon.expiryDate.getTime() < Date.now()) {
            res.status(400).json({ success: false, message: "Coupon code has expired" });
            return;
        }
        if (orderAmount < coupon.minOrderAmount) {
            res.status(400).json({
                success: false,
                message: `Minimum order amount of ₹${coupon.minOrderAmount} is required to apply this coupon`
            });
            return;
        }
        if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
            res.status(400).json({ success: false, message: "Coupon code usage limit exceeded" });
            return;
        }
        // Calculate discount
        let discountAmount = 0;
        if (coupon.discountType === "percentage") {
            discountAmount = (orderAmount * coupon.discountAmount) / 100;
        }
        else {
            discountAmount = coupon.discountAmount;
        }
        // Discount cannot exceed order amount
        discountAmount = Math.min(discountAmount, orderAmount);
        res.status(200).json({
            success: true,
            code: coupon.code,
            discountType: coupon.discountType,
            discountAmount,
            minOrderAmount: coupon.minOrderAmount
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.validateCoupon = validateCoupon;
const createCoupon = async (req, res) => {
    try {
        const { code, discountType, discountAmount, expiryDate, minOrderAmount, usageLimit } = req.body;
        const couponExists = await Coupon_1.Coupon.findOne({ code: code.toUpperCase() });
        if (couponExists) {
            res.status(400).json({ success: false, message: "Coupon code already exists" });
            return;
        }
        const coupon = await Coupon_1.Coupon.create({
            code: code.toUpperCase(),
            discountType,
            discountAmount,
            expiryDate: new Date(expiryDate),
            minOrderAmount,
            usageLimit
        });
        res.status(201).json({ success: true, coupon });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createCoupon = createCoupon;
const getCoupons = async (req, res) => {
    try {
        const coupons = await Coupon_1.Coupon.find({}).sort({ createdAt: -1 });
        res.status(200).json({ success: true, coupons });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getCoupons = getCoupons;
const deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon_1.Coupon.findByIdAndDelete(req.params.id);
        if (!coupon) {
            res.status(404).json({ success: false, message: "Coupon not found" });
            return;
        }
        res.status(200).json({ success: true, message: "Coupon deleted successfully" });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteCoupon = deleteCoupon;
