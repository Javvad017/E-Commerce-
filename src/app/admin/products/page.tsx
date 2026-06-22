"use client";

import { useEffect, useState } from "react";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Package, 
  TrendingUp, 
  Layers,
  Filter,
  X,
  Upload,
  AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { adminService } from "@/services/adminService";
import type { Product, ProductCategory, ProductSize } from "@/types/product";

const CATEGORIES: ProductCategory[] = ["men", "women", "kids", "accessories"];
const SIZES: ProductSize[] = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "28", "30", "32", "34", "36", "38", "40"];
const COMMON_COLORS = ["Black", "White", "Navy", "Grey", "Beige", "Red", "Blue", "Green", "Olive", "Pink", "Yellow"];

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form States
  const [formData, setFormData] = useState({
    name: "",
    brand: "Shoppe",
    category: "men" as ProductCategory,
    subCategory: "",
    price: "",
    discountPrice: "",
    stock: "",
    description: "",
    images: [] as string[],
    colors: [] as string[],
    sizes: [] as ProductSize[],
    tags: [] as string[],
    isFeatured: false,
    isNew: true,
    isBestseller: false,
    specifications: {} as Record<string, string>
  });

  const [newImageUrl, setNewImageUrl] = useState("");
  const [newTag, setNewTag] = useState("");
  const [newSpecKey, setNewSpecKey] = useState("");
  const [newSpecVal, setNewSpecVal] = useState("");

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await adminService.getProductsList();
      setProducts(data);
    } catch (error) {
      toast.error("Failed to load catalog inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      brand: "Shoppe",
      category: "men",
      subCategory: "",
      price: "",
      discountPrice: "",
      stock: "",
      description: "",
      images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80"],
      colors: ["White"],
      sizes: ["M", "L"],
      tags: ["new"],
      isFeatured: false,
      isNew: true,
      isBestseller: false,
      specifications: { Material: "100% Cotton", Care: "Machine Wash" }
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      brand: product.brand || "Shoppe",
      category: product.category,
      subCategory: product.subCategory || "",
      price: String(product.price),
      discountPrice: String(product.discountPrice),
      stock: String(product.stock),
      description: product.description || "",
      images: product.images || [],
      colors: product.colors || [],
      sizes: product.sizes || [],
      tags: product.tags || [],
      isFeatured: !!product.isFeatured,
      isNew: !!product.isNew,
      isBestseller: !!product.isBestseller,
      specifications: product.specifications || {}
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await adminService.deleteProduct(id);
      toast.success("Product deleted successfully");
      loadProducts();
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) return toast.error("Product name is required");
    if (Number(formData.price) <= 0) return toast.error("Price must be greater than 0");
    if (Number(formData.stock) < 0) return toast.error("Stock cannot be negative");
    if (formData.images.length === 0) return toast.error("Provide at least one image URL");

    const payload: Partial<Product> = {
      name: formData.name.trim(),
      brand: formData.brand.trim(),
      category: formData.category,
      subCategory: formData.subCategory.trim(),
      price: Number(formData.price),
      discountPrice: Number(formData.discountPrice) || Number(formData.price),
      stock: Number(formData.stock),
      description: formData.description.trim(),
      images: formData.images,
      colors: formData.colors,
      sizes: formData.sizes,
      tags: formData.tags,
      isFeatured: formData.isFeatured,
      isNew: formData.isNew,
      isBestseller: formData.isBestseller,
      specifications: formData.specifications
    };

    try {
      if (editingProduct) {
        await adminService.updateProduct(editingProduct._id, payload);
        toast.success("Product updated successfully");
      } else {
        await adminService.createProduct(payload);
        toast.success("Product created successfully");
      }
      setIsModalOpen(false);
      loadProducts();
    } catch (error) {
      toast.error("Failed to save product details");
    }
  };

  // Helper additions for Array Fields in form
  const addImage = () => {
    if (!newImageUrl.trim()) return;
    setFormData(prev => ({ ...prev, images: [...prev.images, newImageUrl.trim()] }));
    setNewImageUrl("");
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const toggleSize = (size: ProductSize) => {
    setFormData(prev => {
      const exists = prev.sizes.includes(size);
      const newSizes = exists ? prev.sizes.filter(s => s !== size) : [...prev.sizes, size];
      return { ...prev, sizes: newSizes };
    });
  };

  const toggleColor = (color: string) => {
    setFormData(prev => {
      const exists = prev.colors.includes(color);
      const newColors = exists ? prev.colors.filter(c => c !== color) : [...prev.colors, color];
      return { ...prev, colors: newColors };
    });
  };

  const addTag = () => {
    if (!newTag.trim()) return;
    if (formData.tags.includes(newTag.trim())) return;
    setFormData(prev => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
    setNewTag("");
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const addSpecification = () => {
    if (!newSpecKey.trim() || !newSpecVal.trim()) return;
    setFormData(prev => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [newSpecKey.trim()]: newSpecVal.trim()
      }
    }));
    setNewSpecKey("");
    setNewSpecVal("");
  };

  const removeSpecification = (key: string) => {
    setFormData(prev => {
      const copy = { ...prev.specifications };
      delete copy[key];
      return { ...prev, specifications: copy };
    });
  };

  // Filtered Products List
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) || 
                          product.brand.toLowerCase().includes(search.toLowerCase()) ||
                          product._id.includes(search);
    
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
    
    let matchesStock = true;
    if (stockFilter === "low") matchesStock = product.stock > 0 && product.stock <= 5;
    else if (stockFilter === "out") matchesStock = product.stock === 0;
    else if (stockFilter === "in") matchesStock = product.stock > 5;

    return matchesSearch && matchesCategory && matchesStock;
  });

  return (
    <div className="space-y-6">
      {/* Top Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-neutral-900 tracking-tight">Product Catalog Management</h1>
          <p className="text-neutral-500 text-xs mt-0.5">Maintain, edit, and audit product inventory records.</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-primary text-white text-xs font-bold shadow-md hover:bg-rose-600 transition active:scale-95 cursor-pointer"
        >
          <Plus size={15} /> Add New Product
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-4 shadow-sm">
        {/* Search */}
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by product name, brand, or SKU ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:border-primary text-sm transition placeholder-neutral-400 bg-neutral-50/50"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-neutral-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="py-2.5 pl-3 pr-8 border border-neutral-200 rounded-xl text-xs bg-white font-medium text-neutral-700 outline-none focus:border-primary"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat.toUpperCase()}</option>
              ))}
            </select>
          </div>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="py-2.5 pl-3 pr-8 border border-neutral-200 rounded-xl text-xs bg-white font-medium text-neutral-700 outline-none focus:border-primary"
          >
            <option value="all">All Stock Statuses</option>
            <option value="in">In Stock (&gt; 5)</option>
            <option value="low">Low Stock (1-5)</option>
            <option value="out">Out of Stock (0)</option>
          </select>
        </div>
      </div>

      {/* Catalog Table */}
      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl h-80 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <span className="text-neutral-400 text-xs">Querying product catalog...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl py-16 text-center">
          <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400 mb-4">
            <Package size={22} />
          </div>
          <h3 className="font-bold text-neutral-800 text-sm">No Products Found</h3>
          <p className="text-xs text-neutral-400 mt-1">Try resetting your search or filter configuration.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-neutral-50/70 text-[11px] font-bold text-neutral-500 uppercase tracking-wider border-b border-neutral-200">
                  <th className="py-4 px-6">Product Details</th>
                  <th className="py-4 px-6">SKU ID</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Pricing</th>
                  <th className="py-4 px-6">Stock Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredProducts.map((p) => {
                  const isLow = p.stock > 0 && p.stock <= 5;
                  const isOut = p.stock === 0;

                  return (
                    <tr key={p._id} className="hover:bg-neutral-50/50 transition">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images?.[0]}
                            alt={p.name}
                            className="w-12 h-14 object-cover rounded-lg border border-neutral-100 bg-neutral-50"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-neutral-900 truncate max-w-[200px]">{p.name}</p>
                            <p className="text-[10px] text-neutral-400 font-medium mt-0.5">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs font-mono text-neutral-500">
                        {p._id.substring(p._id.length - 8).toUpperCase()}
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex py-0.5 px-2 rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-600 uppercase">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-neutral-900">₹{p.discountPrice}</span>
                          {p.price > p.discountPrice && (
                            <span className="text-[10px] text-neutral-400 line-through">₹{p.price}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${isOut ? "bg-red-500" : isLow ? "bg-amber-500" : "bg-emerald-500"}`} />
                          <span className={`text-xs font-semibold ${isOut ? "text-red-600" : isLow ? "text-amber-600" : "text-emerald-600"}`}>
                            {isOut ? "Out of Stock" : isLow ? `Low Stock (${p.stock})` : `In Stock (${p.stock})`}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:text-primary hover:border-primary/20 transition cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(p._id)}
                            className="p-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:text-red-500 hover:border-red-100 transition cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CRUD Add/Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          
          {/* Modal Container */}
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto relative z-10 shadow-2xl border border-neutral-100 flex flex-col">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-neutral-100 flex items-center justify-between z-10">
              <h2 className="font-extrabold text-neutral-900 text-base">
                {editingProduct ? `Edit Details: ${editingProduct.name.substring(0, 30)}...` : "Create New Product SKU"}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-6 flex-1">
              {/* Row 1: Name and Brand */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Classic White Oxford Shirt"
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Brand *</label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Row 2: Category & subCategory */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as ProductCategory }))}
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm bg-white focus:outline-none focus:border-primary"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Sub-Category</label>
                  <input
                    type="text"
                    value={formData.subCategory}
                    onChange={(e) => setFormData(prev => ({ ...prev, subCategory: e.target.value }))}
                    placeholder="shirts, jeans, etc."
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Row 3: Pricing and Stock */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Retail Price (MRP) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="2999"
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Discounted Price *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.discountPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, discountPrice: e.target.value }))}
                    placeholder="1799"
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-700">Inventory Stock Level *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    placeholder="50"
                    className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700">Product Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Crafted from premium fabrics..."
                  rows={3}
                  className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary resize-none"
                />
              </div>

              {/* Sizes Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-700 block">Available Sizes *</label>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map(size => {
                    const isSelected = formData.sizes.includes(size);
                    return (
                      <button
                        type="button"
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`py-1.5 px-3 rounded-lg border text-xs font-bold transition cursor-pointer ${
                          isSelected
                            ? "bg-primary border-primary text-white"
                            : "border-neutral-200 text-neutral-600 hover:border-neutral-400 bg-white"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-700 block">Colors</label>
                <div className="flex flex-wrap gap-2">
                  {COMMON_COLORS.map(color => {
                    const isSelected = formData.colors.includes(color);
                    return (
                      <button
                        type="button"
                        key={color}
                        onClick={() => toggleColor(color)}
                        className={`py-1.5 px-3 rounded-lg border text-xs font-medium transition cursor-pointer ${
                          isSelected
                            ? "bg-neutral-900 border-neutral-900 text-white"
                            : "border-neutral-200 text-neutral-600 hover:border-neutral-400 bg-white"
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Images URL List */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-neutral-700 block">Product Images (URLs) *</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addImage}
                    className="py-2.5 px-4 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-bold transition"
                  >
                    Add Image
                  </button>
                </div>

                {/* Thumbnails grid */}
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mt-3">
                  {formData.images.map((url, idx) => (
                    <div key={idx} className="relative group aspect-square border border-neutral-100 rounded-lg overflow-hidden bg-neutral-50">
                      <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute inset-0 bg-red-600/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Checkboxes Row */}
              <div className="flex flex-wrap gap-6 border-t border-neutral-100 pt-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-700">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                    className="rounded border-neutral-300 text-primary focus:ring-primary h-4 w-4"
                  />
                  Featured Item
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-700">
                  <input
                    type="checkbox"
                    checked={formData.isNew}
                    onChange={(e) => setFormData(prev => ({ ...prev, isNew: e.target.checked }))}
                    className="rounded border-neutral-300 text-primary focus:ring-primary h-4 w-4"
                  />
                  New Arrival
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-700">
                  <input
                    type="checkbox"
                    checked={formData.isBestseller}
                    onChange={(e) => setFormData(prev => ({ ...prev, isBestseller: e.target.checked }))}
                    className="rounded border-neutral-300 text-primary focus:ring-primary h-4 w-4"
                  />
                  Bestseller Tag
                </label>
              </div>

              {/* Specifications Management */}
              <div className="border-t border-neutral-100 pt-4 space-y-3">
                <label className="text-xs font-bold text-neutral-700 block">Product Specifications</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSpecKey}
                    onChange={(e) => setNewSpecKey(e.target.value)}
                    placeholder="Material (e.g., Fabric)"
                    className="w-1/3 p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newSpecVal}
                    onChange={(e) => setNewSpecVal(e.target.value)}
                    placeholder="Value (e.g., 100% Cotton)"
                    className="flex-1 p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addSpecification}
                    className="py-2.5 px-4 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-bold transition"
                  >
                    Add Spec
                  </button>
                </div>

                {/* Spec List */}
                <div className="space-y-2 mt-2">
                  {Object.entries(formData.specifications).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center bg-neutral-50 p-2 px-3 rounded-lg border border-neutral-100 text-xs">
                      <span className="font-bold text-neutral-700">{key}: <span className="font-normal text-neutral-600">{val}</span></span>
                      <button
                        type="button"
                        onClick={() => removeSpecification(key)}
                        className="text-neutral-400 hover:text-red-500 transition"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags Management */}
              <div className="border-t border-neutral-100 pt-4 space-y-3">
                <label className="text-xs font-bold text-neutral-700 block">Search Tags</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tags (e.g. summer, denim)"
                    className="flex-1 p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="py-2.5 px-4 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-bold transition"
                  >
                    Add Tag
                  </button>
                </div>

                {/* Tags List */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map(tag => (
                    <span 
                      key={tag} 
                      className="inline-flex items-center gap-1 py-1 px-2.5 rounded-lg bg-neutral-100 text-neutral-600 font-medium text-xs border border-neutral-200"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-neutral-400 hover:text-red-500 transition"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Form Actions footer */}
              <div className="sticky bottom-0 bg-white border-t border-neutral-100 pt-4 flex justify-end gap-3 z-10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-2.5 px-5 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-rose-600 shadow-md transition active:scale-95 cursor-pointer"
                >
                  Save Product Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
