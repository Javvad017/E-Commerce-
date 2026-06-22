import { api } from "./api";
import type { Product, ProductCategory } from "@/types/product";
import type { Order } from "@/types/order";
import type { User } from "@/types/user";
import { MOCK_PRODUCTS } from "@/lib/mockData";

// Coupon interface
export interface CouponData {
  _id?: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountAmount: number;
  expiryDate: string;
  minOrderAmount: number;
  isActive?: boolean;
  usageLimit?: number;
  usageCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminStats {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockCount: number;
  salesTrend: { date: string; revenue: number; orders: number }[];
  categoryDistribution: { category: string; count: number; value: number }[];
  recentActivity: { id: string; type: "order" | "product" | "user"; message: string; time: string }[];
}

// Key helper functions to interact with local storage mock data
const getLocalProducts = (): Product[] => {
  if (typeof window === "undefined") return MOCK_PRODUCTS;
  const stored = localStorage.getItem("admin_products");
  if (!stored) {
    localStorage.setItem("admin_products", JSON.stringify(MOCK_PRODUCTS));
    return MOCK_PRODUCTS;
  }
  return JSON.parse(stored);
};

const saveLocalProducts = (products: Product[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("admin_products", JSON.stringify(products));
  }
};

const getLocalOrders = (): Order[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("admin_orders");
  if (!stored) {
    // Generate some mock orders if none exist
    const mockOrders: Order[] = [
      {
        _id: "ord_1",
        user: { _id: "u_1", name: "Javvad Shaikh", email: "javvad@example.com", role: "user", isVerified: true, createdAt: "2026-06-01T00:00:00Z", updatedAt: "2026-06-01T00:00:00Z" },
        orderItems: [
          { product: "1", name: "Classic White Oxford Shirt", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80", price: 1499, size: "M", color: "White", quantity: 1 }
        ],
        shippingAddress: { name: "Javvad Shaikh", phone: "9876543210", addressLine1: "123 Neon Street", city: "Mumbai", state: "Maharashtra", pincode: "400001", country: "India" },
        paymentMethod: "Razorpay",
        itemsPrice: 1499,
        taxPrice: 270,
        shippingPrice: 100,
        totalPrice: 1869,
        isPaid: true,
        paidAt: "2026-06-15T10:30:00Z",
        isDelivered: true,
        deliveredAt: "2026-06-18T14:20:00Z",
        orderStatus: "delivered",
        createdAt: "2026-06-15T10:30:00Z",
        updatedAt: "2026-06-18T14:20:00Z"
      },
      {
        _id: "ord_2",
        user: { _id: "u_2", name: "Sarah Smith", email: "sarah@example.com", role: "user", isVerified: true, createdAt: "2026-06-10T00:00:00Z", updatedAt: "2026-06-10T00:00:00Z" },
        orderItems: [
          { product: "2", name: "Floral Wrap Dress", image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80", price: 2099, size: "S", color: "Floral Pink", quantity: 1 },
          { product: "4", name: "Girls Unicorn T-Shirt", image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&q=80", price: 499, size: "S", color: "Pink", quantity: 2 }
        ],
        shippingAddress: { name: "Sarah Smith", phone: "9123456789", addressLine1: "456 Rose Gardens", city: "Bangalore", state: "Karnataka", pincode: "560001", country: "India" },
        paymentMethod: "COD",
        itemsPrice: 3097,
        taxPrice: 557,
        shippingPrice: 0,
        totalPrice: 3654,
        isPaid: false,
        isDelivered: false,
        orderStatus: "processing",
        createdAt: "2026-06-18T08:15:00Z",
        updatedAt: "2026-06-18T08:15:00Z"
      },
      {
        _id: "ord_3",
        user: { _id: "u_3", name: "Amit Patel", email: "amit@example.com", role: "user", isVerified: true, createdAt: "2026-06-12T00:00:00Z", updatedAt: "2026-06-12T00:00:00Z" },
        orderItems: [
          { product: "3", name: "Slim Fit Jeans", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80", price: 1799, size: "32", color: "Dark Blue", quantity: 1 }
        ],
        shippingAddress: { name: "Amit Patel", phone: "9812345678", addressLine1: "789 Denim Way", city: "Ahmedabad", state: "Gujarat", pincode: "380001", country: "India" },
        paymentMethod: "Razorpay",
        itemsPrice: 1799,
        taxPrice: 324,
        shippingPrice: 100,
        totalPrice: 2223,
        isPaid: true,
        paidAt: "2026-06-18T19:40:00Z",
        isDelivered: false,
        orderStatus: "pending",
        createdAt: "2026-06-18T19:30:00Z",
        updatedAt: "2026-06-18T19:30:00Z"
      }
    ];
    localStorage.setItem("admin_orders", JSON.stringify(mockOrders));
    return mockOrders;
  }
  return JSON.parse(stored);
};

const saveLocalOrders = (orders: Order[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("admin_orders", JSON.stringify(orders));
  }
};

const getLocalCoupons = (): CouponData[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("admin_coupons");
  if (!stored) {
    const defaultCoupons: CouponData[] = [
      { _id: "cp_1", code: "WELCOME20", discountType: "percentage", discountAmount: 20, minOrderAmount: 1000, expiryDate: "2027-12-31T23:59:59.000Z", isActive: true, usageLimit: 1000, usageCount: 42 },
      { _id: "cp_2", code: "MEN30", discountType: "percentage", discountAmount: 30, minOrderAmount: 2000, expiryDate: "2027-12-31T23:59:59.000Z", isActive: true, usageLimit: 500, usageCount: 18 }
    ];
    localStorage.setItem("admin_coupons", JSON.stringify(defaultCoupons));
    return defaultCoupons;
  }
  return JSON.parse(stored);
};

const saveLocalCoupons = (coupons: CouponData[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("admin_coupons", JSON.stringify(coupons));
  }
};

const getLocalCustomers = (): User[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("admin_users");
  if (!stored) {
    const defaultCustomers: User[] = [
      { _id: "u_admin", name: "Shoppe Admin", email: "admin@aparichit.com", role: "admin", isVerified: true, createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" },
      { _id: "u_1", name: "Javvad Shaikh", email: "javvad@example.com", role: "user", isVerified: true, createdAt: "2026-06-01T10:00:00Z", updatedAt: "2026-06-01T10:00:00Z" },
      { _id: "u_2", name: "Sarah Smith", email: "sarah@example.com", role: "user", isVerified: true, createdAt: "2026-06-10T12:00:00Z", updatedAt: "2026-06-10T12:00:00Z" },
      { _id: "u_3", name: "Amit Patel", email: "amit@example.com", role: "user", isVerified: true, createdAt: "2026-06-12T14:00:00Z", updatedAt: "2026-06-12T14:00:00Z" },
      { _id: "u_4", name: "Neha Sharma", email: "neha@example.com", role: "user", isVerified: true, createdAt: "2026-06-15T09:00:00Z", updatedAt: "2026-06-15T09:00:00Z" }
    ];
    localStorage.setItem("admin_users", JSON.stringify(defaultCustomers));
    return defaultCustomers;
  }
  return JSON.parse(stored);
};

const saveLocalCustomers = (users: User[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("admin_users", JSON.stringify(users));
  }
};

export const adminService = {
  // Stats dashboard aggregator
  getAdminStats: async (): Promise<AdminStats> => {
    try {
      // Try to fetch live data from backend APIs to compute stats
      const [ordersRes, productsRes] = await Promise.all([
        api.get("/orders/admin/all").catch(() => ({ data: [] })),
        api.get("/products?limit=1000").catch(() => ({ data: { products: [] } }))
      ]);

      const liveOrders: Order[] = Array.isArray(ordersRes.data) ? ordersRes.data : ordersRes.data?.orders || [];
      const liveProducts: Product[] = productsRes.data?.products || [];

      const products = liveProducts.length > 0 ? liveProducts : getLocalProducts();
      const orders = liveOrders.length > 0 ? liveOrders : getLocalOrders();
      const customers = getLocalCustomers(); // backend has no fetch users route

      return adminService.compileStats(products, orders, customers);
    } catch (error) {
      console.warn("Failed to retrieve live stats, falling back to local simulation:", error);
      const products = getLocalProducts();
      const orders = getLocalOrders();
      const customers = getLocalCustomers();
      return adminService.compileStats(products, orders, customers);
    }
  },

  compileStats: (products: Product[], orders: Order[], customers: User[]): AdminStats => {
    // 1. Sales metrics
    const totalSales = orders
      .filter(o => o.orderStatus !== "cancelled" && o.isPaid)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const totalOrders = orders.length;
    const totalCustomers = customers.length;
    const totalProducts = products.length;

    // 2. Stock levels
    const lowStockCount = products.filter(p => p.stock <= 5).length;

    // 3. Category distribution (Product volume and cumulative retail value)
    const catMap: Record<string, { count: number; value: number }> = {};
    products.forEach(p => {
      const cat = p.category || "other";
      if (!catMap[cat]) catMap[cat] = { count: 0, value: 0 };
      catMap[cat].count += 1;
      catMap[cat].value += p.discountPrice * p.stock;
    });

    const categoryDistribution = Object.entries(catMap).map(([category, details]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      count: details.count,
      value: Math.round(details.value)
    }));

    // 4. Sales Trends (past 7 days including current)
    const salesTrendMap: Record<string, { revenue: number; orders: number }> = {};
    // Seed past 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      salesTrendMap[key] = { revenue: 0, orders: 0 };
    }

    orders.forEach(o => {
      const date = new Date(o.createdAt);
      const key = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (salesTrendMap[key] !== undefined) {
        if (o.orderStatus !== "cancelled") {
          salesTrendMap[key].revenue += o.totalPrice;
        }
        salesTrendMap[key].orders += 1;
      }
    });

    const salesTrend = Object.entries(salesTrendMap).map(([date, data]) => ({
      date,
      revenue: Math.round(data.revenue),
      orders: data.orders
    }));

    // 5. Recent Activity Feed
    const recentActivity: AdminStats["recentActivity"] = [];
    orders.slice(0, 5).forEach(o => {
      const customerName = typeof o.user === "object" ? o.user?.name : "Customer";
      recentActivity.push({
        id: o._id,
        type: "order",
        message: `Order #${o._id.substring(o._id.length - 6)} placed by ${customerName} for ₹${o.totalPrice}`,
        time: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    });

    products.slice(0, 3).forEach(p => {
      recentActivity.push({
        id: p._id,
        type: "product",
        message: `Product "${p.name}" updated in inventory (${p.stock} units left)`,
        time: "Inventory Log"
      });
    });

    return {
      totalSales: Math.round(totalSales),
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockCount,
      categoryDistribution,
      salesTrend,
      recentActivity
    };
  },

  // ==========================================
  // Order Log Operations
  // ==========================================
  getAllOrders: async (): Promise<Order[]> => {
    try {
      const { data } = await api.get("/orders/admin/all");
      return data;
    } catch (error) {
      console.warn("Failed to fetch admin orders from backend, reading from localStorage:", error);
      return getLocalOrders();
    }
  },

  updateOrderStatus: async (id: string, orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled"): Promise<Order> => {
    try {
      const updateData: any = { orderStatus };
      if (orderStatus === "delivered") {
        updateData.isDelivered = true;
        updateData.deliveredAt = new Date().toISOString();
      }
      if (orderStatus === "shipped") {
        updateData.isPaid = true; // Auto-paid if cash orders are shipped, or credit verified
      }
      const { data } = await api.put(`/orders/${id}/status`, updateData);
      
      // Update local storage sync as well
      const locals = getLocalOrders();
      const idx = locals.findIndex(o => o._id === id);
      if (idx !== -1) {
        locals[idx].orderStatus = orderStatus;
        if (orderStatus === "delivered") {
          locals[idx].isDelivered = true;
          locals[idx].deliveredAt = new Date().toISOString();
        }
        saveLocalOrders(locals);
      }
      
      return data.order;
    } catch (error) {
      console.warn(`Failed to update order ${id} status on backend, applying to localStorage:`, error);
      const locals = getLocalOrders();
      const idx = locals.findIndex(o => o._id === id);
      if (idx === -1) throw new Error("Order not found");
      locals[idx].orderStatus = orderStatus;
      locals[idx].updatedAt = new Date().toISOString();
      if (orderStatus === "delivered") {
        locals[idx].isDelivered = true;
        locals[idx].deliveredAt = new Date().toISOString();
      }
      saveLocalOrders(locals);
      return locals[idx];
    }
  },

  // ==========================================
  // Product inventory catalog management (CRUD)
  // ==========================================
  getProductsList: async (): Promise<Product[]> => {
    try {
      const { data } = await api.get("/products?limit=1000");
      return data.products;
    } catch (error) {
      console.warn("Failed to fetch catalog from backend, reading from localStorage:", error);
      return getLocalProducts();
    }
  },

  createProduct: async (productData: Partial<Product>): Promise<Product> => {
    try {
      const { data } = await api.post("/products", productData);
      // Sync into local storage
      const locals = getLocalProducts();
      locals.unshift(data.product);
      saveLocalProducts(locals);
      return data.product;
    } catch (error) {
      console.warn("Failed to save product to backend, falling back to local simulation:", error);
      const locals = getLocalProducts();
      const slug = (productData.name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      const newProduct: Product = {
        _id: `prod_${Date.now()}`,
        name: productData.name || "Untitled Product",
        slug,
        description: productData.description || "",
        category: (productData.category as ProductCategory) || "men",
        subCategory: productData.subCategory || "",
        brand: productData.brand || "Shoppe",
        price: Number(productData.price) || 0,
        discountPrice: Number(productData.discountPrice) || Number(productData.price) || 0,
        discountPercentage: Math.round(((Number(productData.price || 0) - Number(productData.discountPrice || 0)) / Number(productData.price || 1)) * 100),
        images: productData.images || ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80"],
        colors: productData.colors || ["Black"],
        sizes: productData.sizes || ["M"],
        stock: Number(productData.stock) || 0,
        ratings: 5,
        reviewsCount: 0,
        tags: productData.tags || [],
        isFeatured: !!productData.isFeatured,
        isNew: true,
        isBestseller: false,
        specifications: productData.specifications || {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      locals.unshift(newProduct);
      saveLocalProducts(locals);
      return newProduct;
    }
  },

  updateProduct: async (id: string, productData: Partial<Product>): Promise<Product> => {
    try {
      const { data } = await api.put(`/products/${id}`, productData);
      
      // Update local storage sync
      const locals = getLocalProducts();
      const idx = locals.findIndex(p => p._id === id);
      if (idx !== -1) {
        locals[idx] = { ...locals[idx], ...productData, updatedAt: new Date().toISOString() };
        saveLocalProducts(locals);
      }
      return data.product;
    } catch (error) {
      console.warn(`Failed to edit product ${id} on backend, falling back to localStorage:`, error);
      const locals = getLocalProducts();
      const idx = locals.findIndex(p => p._id === id);
      if (idx === -1) throw new Error("Product not found");

      locals[idx] = {
        ...locals[idx],
        ...productData,
        discountPercentage: Math.round(((Number(productData.price || locals[idx].price) - Number(productData.discountPrice || locals[idx].discountPrice)) / Number(productData.price || locals[idx].price)) * 100),
        updatedAt: new Date().toISOString()
      };

      saveLocalProducts(locals);
      return locals[idx];
    }
  },

  deleteProduct: async (id: string): Promise<boolean> => {
    try {
      await api.delete(`/products/${id}`);
      
      // Remove from localStorage
      const locals = getLocalProducts();
      const filtered = locals.filter(p => p._id !== id);
      saveLocalProducts(filtered);
      return true;
    } catch (error) {
      console.warn(`Failed to delete product ${id} on backend, falling back to localStorage:`, error);
      const locals = getLocalProducts();
      const filtered = locals.filter(p => p._id !== id);
      saveLocalProducts(filtered);
      return true;
    }
  },

  // ==========================================
  // Coupon Management (CRUD)
  // ==========================================
  getCoupons: async (): Promise<CouponData[]> => {
    try {
      const { data } = await api.get("/coupons");
      return data.coupons || data;
    } catch (error) {
      console.warn("Failed to get coupons from backend, returning from localStorage:", error);
      return getLocalCoupons();
    }
  },

  createCoupon: async (couponData: Partial<CouponData>): Promise<CouponData> => {
    try {
      const { data } = await api.post("/coupons", couponData);
      
      // Sync local
      const locals = getLocalCoupons();
      locals.unshift(data.coupon);
      saveLocalCoupons(locals);
      return data.coupon;
    } catch (error) {
      console.warn("Failed to save coupon on backend, saving to localStorage:", error);
      const locals = getLocalCoupons();
      
      const newCoupon: CouponData = {
        _id: `coup_${Date.now()}`,
        code: (couponData.code || "").toUpperCase().trim(),
        discountType: couponData.discountType || "percentage",
        discountAmount: Number(couponData.discountAmount) || 0,
        minOrderAmount: Number(couponData.minOrderAmount) || 0,
        expiryDate: couponData.expiryDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        usageCount: 0,
        usageLimit: Number(couponData.usageLimit) || 100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      locals.unshift(newCoupon);
      saveLocalCoupons(locals);
      return newCoupon;
    }
  },

  deleteCoupon: async (id: string): Promise<boolean> => {
    try {
      await api.delete(`/coupons/${id}`);
      
      // Sync local
      const locals = getLocalCoupons();
      const filtered = locals.filter(c => c._id !== id);
      saveLocalCoupons(filtered);
      return true;
    } catch (error) {
      console.warn(`Failed to delete coupon ${id} on backend, falling back to localStorage:`, error);
      const locals = getLocalCoupons();
      const filtered = locals.filter(c => c._id !== id);
      saveLocalCoupons(filtered);
      return true;
    }
  },

  // ==========================================
  // Customers/Users Directory
  // ==========================================
  getUsers: async (): Promise<User[]> => {
    // No native admin endpoint currently in routes, use local storage + simulation
    return getLocalCustomers();
  },

  deleteUser: async (id: string): Promise<boolean> => {
    const locals = getLocalCustomers();
    const filtered = locals.filter(u => u._id !== id);
    saveLocalCustomers(filtered);
    return true;
  }
};
