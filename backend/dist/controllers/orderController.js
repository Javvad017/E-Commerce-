"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getAdminOrders = exports.getMyOrders = exports.getOrderById = exports.verifyRazorpayPayment = exports.createOrder = void 0;
const Order_1 = require("../models/Order");
const Product_1 = require("../models/Product");
const crypto_1 = __importDefault(require("crypto"));
// Try importing Razorpay; if it fails (not installed), we fall back to a mock mode
let Razorpay;
try {
    Razorpay = require("razorpay");
}
catch (e) {
    Razorpay = null;
}
const getRazorpayInstance = () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (Razorpay && keyId && keySecret && !keyId.startsWith("your_")) {
        return new Razorpay({
            key_id: keyId,
            key_secret: keySecret
        });
    }
    return null;
};
const createOrder = async (req, res) => {
    try {
        const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;
        if (!orderItems || orderItems.length === 0) {
            res.status(400).json({ success: false, message: "No order items provided" });
            return;
        }
        // Verify stock first
        for (const item of orderItems) {
            const product = await Product_1.Product.findById(item.product);
            if (!product) {
                res.status(404).json({ success: false, message: `Product ${item.name} not found` });
                return;
            }
            if (product.stock < item.quantity) {
                res.status(400).json({ success: false, message: `Insufficient stock for product ${product.name}` });
                return;
            }
        }
        // Create the order document in pending status
        const order = await Order_1.Order.create({
            user: req.user?._id,
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            isPaid: false,
            orderStatus: "pending"
        });
        // Handle Razorpay payment integration
        if (paymentMethod === "Razorpay") {
            const razorpay = getRazorpayInstance();
            if (razorpay) {
                const options = {
                    amount: Math.round(totalPrice * 100), // amount in paisa
                    currency: "INR",
                    receipt: `receipt_order_${order._id}`
                };
                const razorpayOrder = await razorpay.orders.create(options);
                // Save Razorpay order ID
                order.paymentResult = {
                    id: razorpayOrder.id,
                    status: "created",
                    update_time: new Date().toISOString(),
                    email_address: req.user?.email || "",
                    razorpayOrderId: razorpayOrder.id
                };
                await order.save();
                res.status(201).json({
                    success: true,
                    order,
                    razorpayOrder: {
                        id: razorpayOrder.id,
                        amount: razorpayOrder.amount,
                        currency: razorpayOrder.currency,
                        key: process.env.RAZORPAY_KEY_ID
                    }
                });
                return;
            }
            else {
                // Fallback mockup mode when Razorpay credentials are not set
                console.log("Razorpay credentials not set or packages missing. Using mock Razorpay mode.");
                const mockOrderId = `order_mock_${Math.random().toString(36).substr(2, 9)}`;
                order.paymentResult = {
                    id: mockOrderId,
                    status: "created",
                    update_time: new Date().toISOString(),
                    email_address: req.user?.email || "",
                    razorpayOrderId: mockOrderId
                };
                await order.save();
                res.status(201).json({
                    success: true,
                    order,
                    isMock: true,
                    razorpayOrder: {
                        id: mockOrderId,
                        amount: Math.round(totalPrice * 100),
                        currency: "INR",
                        key: "mock_key"
                    }
                });
                return;
            }
        }
        // Deduct stock for Cash on Delivery immediately
        for (const item of orderItems) {
            await Product_1.Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity, reviewsCount: 1 } // temporarily track purchase count
            });
        }
        res.status(201).json({ success: true, order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createOrder = createOrder;
const verifyRazorpayPayment = async (req, res) => {
    try {
        const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, isMock } = req.body;
        const order = await Order_1.Order.findById(orderId);
        if (!order) {
            res.status(404).json({ success: false, message: "Order not found" });
            return;
        }
        if (isMock) {
            // Mock validation
            order.isPaid = true;
            order.paidAt = new Date();
            order.orderStatus = "processing";
            if (order.paymentResult) {
                order.paymentResult.status = "paid";
                order.paymentResult.razorpayPaymentId = razorpayPaymentId;
                order.paymentResult.razorpaySignature = "mock_signature";
            }
            await order.save();
            // Deduct stocks
            for (const item of order.orderItems) {
                await Product_1.Product.findByIdAndUpdate(item.product, {
                    $inc: { stock: -item.quantity }
                });
            }
            res.status(200).json({ success: true, message: "Mock payment verified successfully", order });
            return;
        }
        const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
        const generatedSignature = crypto_1.default
            .createHmac("sha256", keySecret)
            .update(`${razorpayOrderId}|${razorpayPaymentId}`)
            .digest("hex");
        if (generatedSignature !== razorpaySignature) {
            res.status(400).json({ success: false, message: "Payment verification failed: invalid signature" });
            return;
        }
        // Mark paid
        order.isPaid = true;
        order.paidAt = new Date();
        order.orderStatus = "processing";
        if (order.paymentResult) {
            order.paymentResult.status = "paid";
            order.paymentResult.razorpayPaymentId = razorpayPaymentId;
            order.paymentResult.razorpaySignature = razorpaySignature;
        }
        await order.save();
        // Deduct stocks
        for (const item of order.orderItems) {
            await Product_1.Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity }
            });
        }
        res.status(200).json({ success: true, message: "Payment verified successfully", order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.verifyRazorpayPayment = verifyRazorpayPayment;
const getOrderById = async (req, res) => {
    try {
        const order = await Order_1.Order.findById(req.params.id).populate("user", "name email");
        if (!order) {
            res.status(404).json({ success: false, message: "Order not found" });
            return;
        }
        // Check if user is owner or admin
        if (order.user._id.toString() !== req.user?._id.toString() && req.user?.role !== "admin") {
            res.status(403).json({ success: false, message: "Access denied" });
            return;
        }
        res.status(200).json({ success: true, order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getOrderById = getOrderById;
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order_1.Order.find({ user: req.user?._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, orders });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getMyOrders = getMyOrders;
// Admin Controllers
const getAdminOrders = async (req, res) => {
    try {
        const orders = await Order_1.Order.find({}).populate("user", "name email").sort({ createdAt: -1 });
        res.status(200).json({ success: true, orders });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getAdminOrders = getAdminOrders;
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order_1.Order.findById(req.params.id);
        if (!order) {
            res.status(404).json({ success: false, message: "Order not found" });
            return;
        }
        order.orderStatus = status;
        if (status === "delivered") {
            order.isDelivered = true;
            order.deliveredAt = new Date();
        }
        await order.save();
        res.status(200).json({ success: true, order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateOrderStatus = updateOrderStatus;
