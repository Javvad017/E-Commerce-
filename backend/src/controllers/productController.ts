import { Request, Response } from "express";
import { Product } from "../models/Product";

export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      category,
      brand,
      minPrice,
      maxPrice,
      sizes,
      colors,
      minRating,
      minDiscount,
      inStock,
      sortBy,
      search,
      page = 1,
      limit = 12
    } = req.query;

    const query: any = {};

    // Filter by Category
    if (category) {
      query.category = category;
    }

    // Filter by Brand
    if (brand) {
      const brandArray = typeof brand === "string" ? brand.split(",") : (brand as string[]);
      query.brand = { $in: brandArray.map(b => new RegExp("^" + b.trim() + "$", "i")) };
    }

    // Filter by Price Range
    if (minPrice || maxPrice) {
      query.discountPrice = {};
      if (minPrice) query.discountPrice.$gte = Number(minPrice);
      if (maxPrice) query.discountPrice.$lte = Number(maxPrice);
    }

    // Filter by Sizes
    if (sizes) {
      const sizeArray = typeof sizes === "string" ? sizes.split(",") : (sizes as string[]);
      query.sizes = { $in: sizeArray };
    }

    // Filter by Colors
    if (colors) {
      const colorArray = typeof colors === "string" ? colors.split(",") : (colors as string[]);
      query.colors = { $in: colorArray.map(c => new RegExp("^" + c.trim() + "$", "i")) };
    }

    // Filter by Rating
    if (minRating) {
      query.ratings = { $gte: Number(minRating) };
    }

    // Filter by Discount
    if (minDiscount) {
      query.discountPercentage = { $gte: Number(minDiscount) };
    }

    // Filter by Stock
    if (inStock === "true" || String(inStock) === "true") {
      query.stock = { $gt: 0 };
    }

    // Search Query
    if (search) {
      const searchRegex = new RegExp(String(search), "i");
      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { tags: { $in: [searchRegex] } },
        { description: searchRegex }
      ];
    }

    // Sort setup
    let sortOptions: any = { createdAt: -1 };
    if (sortBy) {
      switch (sortBy) {
        case "price_asc":
          sortOptions = { discountPrice: 1 };
          break;
        case "price_desc":
          sortOptions = { discountPrice: -1 };
          break;
        case "rating":
          sortOptions = { ratings: -1 };
          break;
        case "bestselling":
          sortOptions = { reviewsCount: -1 };
          break;
        case "newest":
          sortOptions = { createdAt: -1 };
          break;
      }
    }

    // Pagination
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      products,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      limit: limitNum
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const product = await Product.findOne({ slug });

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    res.status(200).json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBrands = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query;
    const matchQuery = category ? { category: String(category) } : {};
    const brands = await Product.distinct("brand", matchQuery);
    res.status(200).json({ success: true, brands });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSearchSuggestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q } = req.query;
    if (!q || String(q).trim() === "") {
      res.status(200).json({ success: true, suggestions: [] });
      return;
    }

    const regex = new RegExp(String(q), "i");
    // Get top 8 matching product titles or brands
    const products = await Product.find({
      $or: [{ name: regex }, { brand: regex }, { tags: { $in: [regex] } }]
    })
      .select("name brand category slug")
      .limit(8);

    const suggestions = products.map((p) => ({
      text: p.name,
      brand: p.brand,
      category: p.category,
      slug: p.slug
    }));

    res.status(200).json({ success: true, suggestions });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin Controllers
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      description,
      category,
      subCategory,
      brand,
      price,
      discountPrice,
      images,
      colors,
      sizes,
      stock,
      tags,
      isFeatured,
      isNew,
      isBestseller,
      specifications
    } = req.body;

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const slugExists = await Product.findOne({ slug });
    if (slugExists) {
      res.status(400).json({
        success: false,
        message: "Product with a similar name/slug already exists. Please choose a unique name."
      });
      return;
    }

    const product = await Product.create({
      name,
      slug,
      description,
      category,
      subCategory,
      brand,
      price,
      discountPrice,
      images,
      colors,
      sizes,
      stock,
      tags,
      isFeatured,
      isNew,
      isBestseller,
      specifications
    });

    res.status(201).json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    // Update slug if name changed
    if (req.body.name && req.body.name !== product.name) {
      const slug = req.body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      const slugExists = await Product.findOne({ slug, _id: { $ne: id } });
      if (slugExists) {
        res.status(400).json({ success: false, message: "Product slug already exists" });
        return;
      }
      product.slug = slug;
    }

    // Apply fields to update
    const fieldsToUpdate = [
      "name",
      "description",
      "category",
      "subCategory",
      "brand",
      "price",
      "discountPrice",
      "images",
      "colors",
      "sizes",
      "stock",
      "tags",
      "isFeatured",
      "isNew",
      "isBestseller",
      "specifications"
    ];

    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        (product as any)[field] = req.body[field];
      }
    });

    await product.save();
    res.status(200).json({ success: true, product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
