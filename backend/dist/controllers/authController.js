"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAddress = exports.updateAddress = exports.addAddress = exports.updateProfile = exports.getProfile = exports.googleLogin = exports.login = exports.resendOTP = exports.verifyOTP = exports.register = void 0;
const User_1 = require("../models/User");
const generateToken_1 = require("../utils/generateToken");
// Generate random 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
const register = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        const userExists = await User_1.User.findOne({ email });
        if (userExists) {
            res.status(400).json({ success: false, message: "User already exists with this email" });
            return;
        }
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        const user = await User_1.User.create({
            name,
            email,
            password,
            phone,
            otp,
            otpExpires,
            isVerified: false
        });
        // Send OTP (mock console log)
        console.log(`[OTP Sent to ${email}]: ${otp}`);
        res.status(201).json({
            success: true,
            message: "Registration successful. Please verify OTP sent to your email.",
            // In development, return the OTP so the developer is not blocked
            otp: process.env.NODE_ENV !== "production" ? otp : undefined
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.register = register;
const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User_1.User.findOne({ email });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        if (user.isVerified) {
            res.status(400).json({ success: false, message: "Email is already verified" });
            return;
        }
        if (!user.otp || !user.otpExpires || user.otp !== otp || user.otpExpires.getTime() < Date.now()) {
            res.status(400).json({ success: false, message: "Invalid or expired OTP" });
            return;
        }
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();
        const token = (0, generateToken_1.generateToken)(user._id);
        res.status(200).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.verifyOTP = verifyOTP;
const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User_1.User.findOne({ email });
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        if (user.isVerified) {
            res.status(400).json({ success: false, message: "Email is already verified" });
            return;
        }
        const otp = generateOTP();
        user.otp = otp;
        user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
        await user.save();
        console.log(`[OTP Resent to ${email}]: ${otp}`);
        res.status(200).json({
            success: true,
            message: "OTP resent successfully",
            otp: process.env.NODE_ENV !== "production" ? otp : undefined
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.resendOTP = resendOTP;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User_1.User.findOne({ email }).select("+password");
        if (!user) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
            return;
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
            return;
        }
        if (!user.isVerified) {
            res.status(403).json({ success: false, message: "Please verify your email before logging in" });
            return;
        }
        const token = (0, generateToken_1.generateToken)(user._id);
        res.status(200).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.login = login;
const googleLogin = async (req, res) => {
    try {
        const { token: googleToken, email, name, avatar } = req.body;
        // Direct creation/login for social login using provided verified details
        let user = await User_1.User.findOne({ email });
        if (!user) {
            user = await User_1.User.create({
                name,
                email,
                avatar,
                isVerified: true // OAuth emails are already verified
            });
        }
        const token = (0, generateToken_1.generateToken)(user._id);
        res.status(200).json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.googleLogin = googleLogin;
const getProfile = async (req, res) => {
    try {
        if (!req.user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        res.status(200).json({
            success: true,
            user: {
                _id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                phone: req.user.phone,
                avatar: req.user.avatar,
                role: req.user.role,
                isVerified: req.user.isVerified,
                addresses: req.user.addresses,
                createdAt: req.user.createdAt,
                updatedAt: req.user.updatedAt
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        const user = await User_1.User.findById(req.user?._id);
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        user.name = req.body.name || user.name;
        user.phone = req.body.phone || user.phone;
        user.avatar = req.body.avatar || user.avatar;
        if (req.body.password) {
            user.password = req.body.password;
        }
        const updatedUser = await user.save();
        res.status(200).json({
            success: true,
            user: {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                avatar: updatedUser.avatar,
                role: updatedUser.role,
                isVerified: updatedUser.isVerified,
                createdAt: updatedUser.createdAt,
                updatedAt: updatedUser.updatedAt
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateProfile = updateProfile;
const addAddress = async (req, res) => {
    try {
        const user = await User_1.User.findById(req.user?._id);
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        const newAddress = {
            name: req.body.name,
            phone: req.body.phone,
            addressLine1: req.body.addressLine1,
            addressLine2: req.body.addressLine2,
            city: req.body.city,
            state: req.body.state,
            pincode: req.body.pincode,
            country: req.body.country || "India",
            isDefault: req.body.isDefault || false,
            type: req.body.type || "home"
        };
        if (newAddress.isDefault) {
            user.addresses.forEach((addr) => {
                addr.isDefault = false;
            });
        }
        user.addresses.push(newAddress);
        await user.save();
        res.status(200).json({ success: true, addresses: user.addresses });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.addAddress = addAddress;
const updateAddress = async (req, res) => {
    try {
        const user = await User_1.User.findById(req.user?._id);
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        const { addressId } = req.params;
        const address = user.addresses.id(addressId);
        if (!address) {
            res.status(404).json({ success: false, message: "Address not found" });
            return;
        }
        address.name = req.body.name || address.name;
        address.phone = req.body.phone || address.phone;
        address.addressLine1 = req.body.addressLine1 || address.addressLine1;
        address.addressLine2 = req.body.addressLine2 !== undefined ? req.body.addressLine2 : address.addressLine2;
        address.city = req.body.city || address.city;
        address.state = req.body.state || address.state;
        address.pincode = req.body.pincode || address.pincode;
        address.country = req.body.country || address.country;
        address.type = req.body.type || address.type;
        if (req.body.isDefault !== undefined) {
            address.isDefault = req.body.isDefault;
            if (address.isDefault) {
                user.addresses.forEach((addr) => {
                    if (addr._id?.toString() !== addressId) {
                        addr.isDefault = false;
                    }
                });
            }
        }
        await user.save();
        res.status(200).json({ success: true, addresses: user.addresses });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateAddress = updateAddress;
const deleteAddress = async (req, res) => {
    try {
        const user = await User_1.User.findById(req.user?._id);
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        const { addressId } = req.params;
        user.addresses.pull({ _id: addressId });
        await user.save();
        res.status(200).json({ success: true, addresses: user.addresses });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteAddress = deleteAddress;
