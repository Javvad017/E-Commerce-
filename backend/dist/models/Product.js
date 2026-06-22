"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ProductSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    category: {
        type: String,
        required: true,
        enum: ["men", "women", "kids", "accessories"]
    },
    subCategory: { type: String, trim: true },
    brand: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, default: 0 },
    images: { type: [String], required: true },
    colors: { type: [String], required: true },
    sizes: { type: [String], required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    ratings: { type: Number, default: 5, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    tags: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isNewProduct: { type: Boolean, default: true },
    isBestseller: { type: Boolean, default: false },
    specifications: { type: Map, of: String }
}, {
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            ret.isNew = ret.isNewProduct;
            delete ret.isNewProduct;
            return ret;
        }
    }
});
// Auto-calculate discount percentage before saving
ProductSchema.pre("save", function (next) {
    if (this.price > 0) {
        this.discountPercentage = Math.round(((this.price - this.discountPrice) / this.price) * 100);
    }
    next();
});
exports.Product = mongoose_1.default.model("Product", ProductSchema);
