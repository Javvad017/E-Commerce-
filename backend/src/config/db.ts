import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || "");
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    console.error(`[Warning] Error connecting to MongoDB: ${error.message}`);
    console.log("Server will continue running. Setup your MONGODB_URI in backend/.env to connect to database.");
  }
};
