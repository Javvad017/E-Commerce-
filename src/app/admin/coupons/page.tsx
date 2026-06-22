"use client";

import { useEffect, useState } from "react";
import { 
  Plus, 
  Trash2, 
  Ticket, 
  Percent, 
  DollarSign, 
  Calendar, 
  Users, 
  Activity,
  X,
  AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import { adminService, type CouponData } from "@/services/adminService";

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<CouponData[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountAmount, setDiscountAmount] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [expiryDate, setExpiryDate] = useState("");
  const [usageLimit, setUsageLimit] = useState("100");

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await adminService.getCoupons();
      setCoupons(data);
    } catch (error) {
      toast.error("Failed to load active promo codes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) return toast.error("Coupon code is required");
    const amount = Number(discountAmount);
    if (isNaN(amount) || amount <= 0) return toast.error("Discount amount must be greater than 0");
    if (discountType === "percentage" && amount > 100) return toast.error("Percentage discount cannot exceed 100%");
    if (!expiryDate) return toast.error("Expiry date is required");

    const payload: Partial<CouponData> = {
      code: code.toUpperCase().trim(),
      discountType,
      discountAmount: amount,
      minOrderAmount: Number(minOrderAmount) || 0,
      expiryDate: new Date(expiryDate).toISOString(),
      usageLimit: Number(usageLimit) || 100
    };

    try {
      await adminService.createCoupon(payload);
      toast.success(`Coupon code ${code.toUpperCase()} generated!`);
      // Reset form
      setCode("");
      setDiscountAmount("");
      setMinOrderAmount("0");
      setExpiryDate("");
      setUsageLimit("100");
      loadCoupons();
    } catch (error) {
      toast.error("Failed to generate coupon");
    }
  };

  const handleDeleteCoupon = async (id: string, codeStr: string) => {
    if (!window.confirm(`Are you sure you want to delete promo code "${codeStr}"?`)) return;

    try {
      await adminService.deleteCoupon(id);
      toast.success("Coupon code deleted successfully");
      loadCoupons();
    } catch (error) {
      toast.error("Failed to delete coupon");
    }
  };

  const isExpired = (dateStr: string) => {
    return new Date(dateStr).getTime() < Date.now();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div>
        <h1 className="text-xl font-extrabold text-neutral-900 tracking-tight">Coupon Code Promotions</h1>
        <p className="text-neutral-500 text-xs mt-0.5">Manage, generate, and revoke discount codes for campaigns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left column: Create Coupon Form */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-1.5 bg-primary/10 text-primary border border-primary/10 rounded-lg">
              <Ticket size={16} />
            </div>
            <h2 className="font-bold text-neutral-800 text-sm">Generate Promo Code</h2>
          </div>

          <form onSubmit={handleCreateCoupon} className="space-y-4">
            {/* Code */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700">Coupon Code *</label>
              <input
                type="text"
                required
                placeholder="E.g., MEN30, WELCOME20"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary uppercase font-mono font-bold tracking-wider"
              />
            </div>

            {/* Discount Type & Amount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700">Type *</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed")}
                  className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm bg-white focus:outline-none focus:border-primary font-medium"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Flat (₹)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700">Discount Amount *</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-semibold">
                    {discountType === "percentage" ? "%" : "₹"}
                  </span>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="30"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Min Order & Usage Limit */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700">Min Cart Spend (₹)</label>
                <input
                  type="number"
                  min={0}
                  placeholder="1000"
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                  className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700">Max Usage Limit</label>
                <input
                  type="number"
                  min={1}
                  placeholder="100"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                />
              </div>
            </div>

            {/* Expiry Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-700">Expiry Date *</label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full p-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary font-medium"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-primary text-white text-xs font-bold shadow-md hover:bg-rose-600 transition active:scale-95 cursor-pointer mt-2"
            >
              Generate Coupon
            </button>
          </form>
        </div>

        {/* Right column: Coupons List */}
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden lg:col-span-2">
          <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
            <h2 className="font-bold text-neutral-800 text-sm">Active & Historic Campaign Coupons</h2>
            <span className="text-[10px] font-bold bg-neutral-100 py-1 px-3 rounded-full text-neutral-500 uppercase tracking-wide">
              {coupons.length} Campaign Rules
            </span>
          </div>

          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-3">
              <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
              <span className="text-neutral-400 text-xs">Querying campaigns...</span>
            </div>
          ) : coupons.length === 0 ? (
            <div className="py-16 text-center">
              <Ticket size={24} className="text-neutral-300 mx-auto mb-3" />
              <p className="text-xs text-neutral-400">No promo codes generated yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {coupons.map((c) => {
                const expired = c.expiryDate ? isExpired(c.expiryDate) : false;
                const limit = c.usageLimit || 100;
                const usage = c.usageCount || 0;
                const percentUsed = Math.min(Math.round((usage / limit) * 100), 100);

                return (
                  <div key={c._id} className="p-5 flex items-start justify-between gap-4 hover:bg-neutral-50/30 transition">
                    <div className="space-y-3 flex-1 min-w-0">
                      {/* Top Header info */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-extrabold text-xs tracking-wider bg-primary/10 text-primary py-1 px-2.5 rounded-lg border border-primary/10 select-all uppercase">
                          {c.code}
                        </span>
                        <span className="text-xs font-bold text-neutral-800">
                          {c.discountType === "percentage" ? `${c.discountAmount}% Off` : `₹${c.discountAmount} Flat Off`}
                        </span>
                        {expired ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-red-600 bg-red-50 border border-red-100 py-0.5 px-2 rounded-full uppercase tracking-wider">
                            Expired
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 py-0.5 px-2 rounded-full uppercase tracking-wider">
                            Active
                          </span>
                        )}
                      </div>

                      {/* Detail conditions */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-[11px] text-neutral-500 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-neutral-400" />
                          <span>Exp: {new Date(c.expiryDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <DollarSign size={13} className="text-neutral-400" />
                          <span>Min Spend: ₹{c.minOrderAmount}</span>
                        </div>
                        <div className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                          <Users size={13} className="text-neutral-400" />
                          <span>Redeemed: {usage}/{limit}</span>
                        </div>
                      </div>

                      {/* Usage bar */}
                      <div className="space-y-1 max-w-xs">
                        <div className="flex justify-between text-[10px] text-neutral-400 font-medium">
                          <span>Usage progress</span>
                          <span>{percentUsed}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${expired ? "bg-neutral-300" : "bg-primary"} rounded-full transition-all`} 
                            style={{ width: `${percentUsed}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => c._id && handleDeleteCoupon(c._id, c.code)}
                      className="p-1.5 rounded-lg border border-neutral-200 text-neutral-400 hover:text-red-500 hover:border-red-100 transition cursor-pointer self-center"
                      title="Revoke Coupon"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
