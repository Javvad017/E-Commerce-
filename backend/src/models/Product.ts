import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  category: "men" | "women" | "kids" | "accessories";
  subCategory?: string;
  brand: string;
  price: number;
  discountPrice: number;
  discountPercentage: number;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  ratings: number;
  reviewsCount: number;
  tags: string[];
  isFeatured: boolean;
  isNewProduct: boolean;
  isBestseller: boolean;
  specifications?: Map<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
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
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.isNew = ret.isNewProduct;
        delete (ret as any).isNewProduct;
        return ret;
      }
    }
  }
);

// Auto-calculate discount percentage before saving
ProductSchema.pre("save", function(this: any, next) {
  if (this.price > 0) {
    this.discountPercentage = Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  next();
});

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
