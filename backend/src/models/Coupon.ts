import mongoose, { Schema, Document } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  discountType: "percentage" | "fixed";
  discountAmount: number;
  expiryDate: Date;
  minOrderAmount: number;
  isActive: boolean;
  usageLimit: number;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, required: true, enum: ["percentage", "fixed"], default: "percentage" },
    discountAmount: { type: Number, required: true, min: 0 },
    expiryDate: { type: Date, required: true },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    usageLimit: { type: Number, default: 100 },
    usageCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Coupon = mongoose.model<ICoupon>("Coupon", CouponSchema);
