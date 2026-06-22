"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const generateToken = (id) => {
    const payload = { id: id.toString() };
    const secret = process.env.JWT_SECRET || "your_super_secret_jwt_key_change_this_in_production";
    const options = { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") };
    return jsonwebtoken_1.default.sign(payload, secret, options);
};
exports.generateToken = generateToken;
