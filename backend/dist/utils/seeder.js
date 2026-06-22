"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = void 0;
const Product_1 = require("../models/Product");
const User_1 = require("../models/User");
const Coupon_1 = require("../models/Coupon");
const MOCK_PRODUCTS = [
    {
        name: "Classic White Oxford Shirt",
        description: "A timeless Oxford shirt crafted from premium 100% cotton. Perfect for both formal and casual occasions. Features a button-down collar and a relaxed fit.",
        category: "men",
        subCategory: "shirts",
        brand: "APARICHIT",
        price: 2499,
        discountPrice: 1499,
        images: [
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80",
            "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&q=80",
            "https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=600&q=80",
        ],
        colors: ["White", "Light Blue", "Pink"],
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 50,
        ratings: 4.5,
        reviewsCount: 128,
        tags: ["shirt", "formal", "cotton", "white"],
        isFeatured: true,
        isNew: false,
        isBestseller: true,
        specifications: {
            Material: "100% Cotton",
            Fit: "Regular",
            Sleeve: "Full Sleeve",
            Care: "Machine Wash",
        }
    },
    {
        name: "Floral Wrap Dress",
        description: "A stunning floral wrap dress with a flattering silhouette. Made from lightweight chiffon fabric, perfect for summer outings.",
        category: "women",
        subCategory: "dresses",
        brand: "APARICHIT",
        price: 3499,
        discountPrice: 2099,
        images: [
            "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80",
            "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?w=600&q=80",
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
        ],
        colors: ["Floral Pink", "Floral Blue", "Floral Yellow"],
        sizes: ["XS", "S", "M", "L", "XL"],
        stock: 35,
        ratings: 4.7,
        reviewsCount: 89,
        tags: ["dress", "floral", "summer", "women"],
        isFeatured: true,
        isNew: true,
        isBestseller: false,
        specifications: {
            Material: "100% Chiffon",
            Fit: "Wrap",
            Length: "Midi",
            Care: "Hand Wash Only",
        }
    },
    {
        name: "Slim Fit Jeans",
        description: "Premium slim-fit jeans with a modern cut. Made from stretch denim for ultimate comfort and style.",
        category: "men",
        subCategory: "jeans",
        brand: "APARICHIT",
        price: 2999,
        discountPrice: 1799,
        images: [
            "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80",
            "https://images.unsplash.com/photo-1475178626620-a4d074967452?w=600&q=80",
        ],
        colors: ["Dark Blue", "Black", "Grey"],
        sizes: ["28", "30", "32", "34", "36"],
        stock: 80,
        ratings: 4.4,
        reviewsCount: 256,
        tags: ["jeans", "denim", "slim-fit", "men"],
        isFeatured: true,
        isNew: false,
        isBestseller: true,
        specifications: {
            Material: "98% Cotton, 2% Elastane",
            Fit: "Slim",
            Rise: "Mid Rise",
            Care: "Machine Wash Cold",
        }
    },
    {
        name: "Girls Unicorn T-Shirt",
        description: "Adorable unicorn print t-shirt for kids. Made from soft, breathable cotton that keeps kids comfortable all day.",
        category: "kids",
        subCategory: "t-shirts",
        brand: "APARICHIT",
        price: 799,
        discountPrice: 499,
        images: [
            "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&q=80",
            "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=600&q=80",
        ],
        colors: ["Pink", "Purple", "White"],
        sizes: ["XS", "S", "M", "L"],
        stock: 100,
        ratings: 4.8,
        reviewsCount: 342,
        tags: ["kids", "girls", "unicorn", "t-shirt"],
        isFeatured: true,
        isNew: true,
        isBestseller: false,
        specifications: {
            Material: "100% Cotton",
            Fit: "Regular",
            Care: "Machine Wash",
        }
    },
    {
        name: "Women Blazer Suit",
        description: "Power dressing redefined. This sharp blazer suit exudes confidence and professionalism. Perfect for the modern working woman.",
        category: "women",
        subCategory: "suits",
        brand: "APARICHIT",
        price: 5999,
        discountPrice: 3599,
        images: [
            "https://images.unsplash.com/photo-1614251056798-0a63eda2bb25?w=600&q=80",
            "https://images.unsplash.com/photo-1548536468-be64b5c29e29?w=600&q=80",
        ],
        colors: ["Black", "Navy", "Camel"],
        sizes: ["XS", "S", "M", "L", "XL"],
        stock: 25,
        ratings: 4.6,
        reviewsCount: 67,
        tags: ["blazer", "formal", "women", "suit"],
        isFeatured: true,
        isNew: false,
        isBestseller: false,
        specifications: {
            Material: "80% Polyester, 20% Viscose",
            Fit: "Regular",
            Closure: "Button",
            Care: "Dry Clean Only",
        }
    },
    {
        name: "Men Graphic Hoodie",
        description: "Stay warm and stylish with this premium graphic hoodie. Features a kangaroo pocket, adjustable drawstring, and a cozy fleece interior.",
        category: "men",
        subCategory: "hoodies",
        brand: "APARICHIT",
        price: 2199,
        discountPrice: 1319,
        images: [
            "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80",
            "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=600&q=80",
        ],
        colors: ["Black", "Grey", "Navy", "Olive"],
        sizes: ["S", "M", "L", "XL", "XXL"],
        stock: 60,
        ratings: 4.3,
        reviewsCount: 189,
        tags: ["hoodie", "casual", "men", "graphic"],
        isFeatured: false,
        isNew: true,
        isBestseller: false,
        specifications: {
            Material: "60% Cotton, 40% Polyester",
            Fit: "Regular",
            Care: "Machine Wash",
        }
    },
    {
        name: "Maxi Skirt Boho Style",
        description: "Free-spirited and feminine, this boho maxi skirt features an elastic waist, vibrant patterns, and flowing fabric for effortless style.",
        category: "women",
        subCategory: "skirts",
        brand: "APARICHIT",
        price: 1899,
        discountPrice: 1139,
        images: [
            "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80",
            "https://images.unsplash.com/photo-1553654237-f1f58dfffd55?w=600&q=80",
        ],
        colors: ["Multicolor", "Earthy", "Ocean Blue"],
        sizes: ["XS", "S", "M", "L", "XL"],
        stock: 42,
        ratings: 4.5,
        reviewsCount: 112,
        tags: ["skirt", "boho", "women", "maxi"],
        isFeatured: false,
        isNew: false,
        isBestseller: true,
        specifications: {
            Material: "100% Rayon",
            Length: "Maxi",
            Waist: "Elastic",
            Care: "Hand Wash",
        }
    },
    {
        name: "Boys Cargo Shorts",
        description: "Durable and practical cargo shorts for active kids. Multiple pockets for all their little adventures.",
        category: "kids",
        subCategory: "shorts",
        brand: "APARICHIT",
        price: 999,
        discountPrice: 599,
        images: [
            "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600&q=80",
            "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600&q=80",
        ],
        colors: ["Khaki", "Olive", "Navy", "Black"],
        sizes: ["XS", "S", "M", "L"],
        stock: 75,
        ratings: 4.2,
        reviewsCount: 98,
        tags: ["kids", "boys", "cargo", "shorts"],
        isFeatured: false,
        isNew: false,
        isBestseller: false,
        specifications: {
            Material: "100% Cotton",
            Fit: "Regular",
            Pockets: "6 Pockets",
            Care: "Machine Wash",
        }
    }
];
const seedDatabase = async () => {
    try {
        // 1. Seed Products if empty
        const productCount = await Product_1.Product.countDocuments();
        if (productCount === 0) {
            console.log("Database empty. Seeding mock products...");
            const productsToInsert = MOCK_PRODUCTS.map((prod) => {
                const { isNew, ...rest } = prod;
                const slug = prod.name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)+/g, "");
                return {
                    ...rest,
                    isNewProduct: isNew,
                    slug
                };
            });
            await Product_1.Product.insertMany(productsToInsert);
            console.log(`${productsToInsert.length} products successfully seeded!`);
        }
        // 2. Seed Admin User if empty
        const adminCount = await User_1.User.countDocuments({ role: "admin" });
        if (adminCount === 0) {
            console.log("No admin user found. Creating default admin...");
            await User_1.User.create({
                name: "Admin User",
                email: "admin@shoppe.com",
                password: "adminpassword123", // Will be hashed by pre-save hook
                phone: "9876543210",
                role: "admin",
                isVerified: true
            });
            console.log("Default Admin User created: admin@shoppe.com / adminpassword123");
        }
        // 3. Seed Default Coupons if empty
        const couponCount = await Coupon_1.Coupon.countDocuments();
        if (couponCount === 0) {
            console.log("No coupons found. Seeding default coupons...");
            await Coupon_1.Coupon.create([
                {
                    code: "WELCOME20",
                    discountType: "percentage",
                    discountAmount: 20,
                    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
                    minOrderAmount: 499,
                    usageLimit: 1000,
                    usageCount: 0,
                    isActive: true
                },
                {
                    code: "FESTIVE500",
                    discountType: "fixed",
                    discountAmount: 500,
                    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
                    minOrderAmount: 1999,
                    usageLimit: 500,
                    usageCount: 0,
                    isActive: true
                }
            ]);
            console.log("Default coupons seeded successfully!");
        }
    }
    catch (error) {
        console.error("Error seeding database:", error);
    }
};
exports.seedDatabase = seedDatabase;
