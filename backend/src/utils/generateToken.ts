import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export const generateToken = (id: mongoose.Types.ObjectId): string => {
  const payload = { id: id.toString() };
  const secret = process.env.JWT_SECRET || "your_super_secret_jwt_key_change_this_in_production";
  const options = { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any };
  
  return jwt.sign(payload, secret, options);
};
