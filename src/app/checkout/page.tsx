"use client";

// ============================================================
// Page: Checkout — Shipping, Payment & Checkout Flow
// ============================================================

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CreditCard, Landmark, CheckCircle, ShieldCheck, AlertCircle, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { orderService } from "@/services/orderService";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";

// dynamic script loader for Razorpay
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getCartSummary, couponCode, clearCart } = useCartStore();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const summary = getCartSummary();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error("Please sign in to complete your checkout");
      router.push(`/auth/login?redirect=/checkout`);
    }
  }, [isAuthenticated, authLoading, router]);

  // Form states
  const [address, setAddress] = useState({
    name: user?.name || "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({ ...prev, name: user.name }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Razorpay">("Razorpay");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock Payment Gateway Modal States
  const [showMockGateway, setShowMockGateway] = useState(false);
  const [mockGatewayDetails, setMockGatewayDetails] = useState<any>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!address.name.trim()) return "Full Name is required";
    if (!address.phone.trim() || !/^\d{10}$/.test(address.phone.trim())) return "Valid 10-digit Phone Number is required";
    if (!address.addressLine1.trim()) return "Address Line 1 is required";
    if (!address.city.trim()) return "City is required";
    if (!address.state.trim()) return "State is required";
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode.trim())) return "Valid 6-digit Pincode is required";
    return null;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const errorMsg = validateForm();
    if (errorMsg) {
      toast.error(errorMsg);
      return;
    }

    setIsSubmitting(true);

    try {
      const orderItems = items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.images[0],
        price: item.product.discountPrice,
        size: item.selectedSize,
        color: item.selectedColor,
        quantity: item.quantity,
      }));

      const payload = {
        orderItems,
        shippingAddress: address,
        paymentMethod,
        itemsPrice: summary.subtotal - summary.discount,
        taxPrice: 0,
        shippingPrice: summary.shippingCharge,
        totalPrice: summary.total,
      };

      const res = await orderService.createOrder(payload);

      if (res.success && res.order) {
        const order = res.order;

        if (paymentMethod === "COD") {
          // Cash on Delivery is confirmed immediately
          clearCart();
          toast.success("Order placed successfully!", { icon: "📦" });
          router.push(`/checkout/confirmation?orderId=${order._id}`);
          return;
        }

        // Handle Razorpay Online Payment Flow
        if (res.isMock) {
          // Trigger the premium mock payment gateway modal simulation
          setMockGatewayDetails({ order, razorpayOrder: res.razorpayOrder });
          setShowMockGateway(true);
          setIsSubmitting(false);
          return;
        }

        // Load real Razorpay checkout
        const isScriptLoaded = await loadRazorpayScript();
        if (!isScriptLoaded) {
          toast.error("Razorpay SDK failed to load. Please check your internet connection.");
          setIsSubmitting(false);
          return;
        }

        const options = {
          key: res.razorpayOrder.key,
          amount: res.razorpayOrder.amount,
          currency: res.razorpayOrder.currency,
          name: "Shoppe",
          description: "E-Commerce Clothing Purchase",
          order_id: res.razorpayOrder.id,
          handler: async function (response: any) {
            try {
              setIsSubmitting(true);
              const verifyRes = await orderService.verifyPayment({
                orderId: order._id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              });

              if (verifyRes.success) {
                clearCart();
                toast.success("Payment verified successfully!", { icon: "💳" });
                router.push(`/checkout/confirmation?orderId=${order._id}`);
              } else {
                toast.error("Payment verification failed.");
              }
            } catch (err: any) {
              toast.error(err.message || "Payment verification error");
            } finally {
              setIsSubmitting(false);
            }
          },
          prefill: {
            name: address.name,
            email: user?.email || "",
            contact: address.phone,
          },
          theme: {
            color: "#FF3F6C",
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          toast.error(`Payment failed: ${response.error.description}`);
        });
        rzp.open();
        setIsSubmitting(false);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "An error occurred placing the order");
      setIsSubmitting(false);
    }
  };

  // Simulate payment completion in Mock Mode
  const handleSimulateMockPayment = async (success: boolean) => {
    if (!success) {
      toast.error("Mock payment transaction cancelled/failed.");
      setShowMockGateway(false);
      return;
    }

    setIsSubmitting(true);
    const { order, razorpayOrder } = mockGatewayDetails;

    try {
      const mockPaymentId = `pay_mock_${Math.random().toString(36).substring(2, 11)}`;
      const verifyRes = await orderService.verifyPayment({
        orderId: order._id,
        razorpayPaymentId: mockPaymentId,
        razorpayOrderId: razorpayOrder.id,
        razorpaySignature: "mock_signature_success",
        isMock: true,
      });

      if (verifyRes.success) {
        clearCart();
        setShowMockGateway(false);
        toast.success("Mock payment successful!", { icon: "💳" });
        router.push(`/checkout/confirmation?orderId=${order._id}`);
      } else {
        toast.error("Mock verification failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Mock payment error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center container-app py-16 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag size={36} className="text-gray-400" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#1a1916] mb-3">No Items to Checkout</h1>
        <p className="text-gray-500 mb-8 max-w-sm">Please add items to your cart first.</p>
        <Link href="/cart" className="btn btn-primary px-8 py-3.5 text-sm uppercase font-semibold">
          Go To Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-10 relative">
      <div className="container-app">
        {/* Back Link */}
        <Link href="/cart" className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-800 uppercase tracking-wider mb-6 transition-colors">
          <ArrowLeft size={14} /> Back to Cart
        </Link>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#1a1916] mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Shipping Form */}
          <div className="lg:col-span-8 bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8">
            <h2 className="font-serif text-2xl font-semibold text-gray-800 mb-6">Delivery Address</h2>
            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={address.name}
                    onChange={handleInputChange}
                    placeholder="E.g., Jawad Ahmed"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={address.phone}
                    onChange={handleInputChange}
                    placeholder="10-digit number"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="addressLine1" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Address Line 1</label>
                <input
                  id="addressLine1"
                  type="text"
                  name="addressLine1"
                  value={address.addressLine1}
                  onChange={handleInputChange}
                  placeholder="Flat/House No, Building, Street"
                  required
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                />
              </div>

              <div>
                <label htmlFor="addressLine2" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Address Line 2 (Optional)</label>
                <input
                  id="addressLine2"
                  type="text"
                  name="addressLine2"
                  value={address.addressLine2}
                  onChange={handleInputChange}
                  placeholder="Landmark, Area, Colony"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="city" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">City</label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    value={address.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                  />
                </div>
                <div>
                  <label htmlFor="state" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">State</label>
                  <input
                    id="state"
                    type="text"
                    name="state"
                    value={address.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                  />
                </div>
                <div>
                  <label htmlFor="pincode" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Pincode</label>
                  <input
                    id="pincode"
                    type="text"
                    name="pincode"
                    value={address.pincode}
                    onChange={handleInputChange}
                    placeholder="6-digit PIN"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-medium text-gray-800"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="border-t border-[#F7F7F5] pt-6 mt-8">
                <h2 className="font-serif text-2xl font-semibold text-gray-800 mb-6">Payment Method</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Razorpay Toggle */}
                  <label className={`flex items-start gap-4 p-4 border rounded-xl cursor-pointer transition-all ${
                    paymentMethod === "Razorpay" ? "border-brand-pink bg-pink-50/30" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Razorpay"
                      checked={paymentMethod === "Razorpay"}
                      onChange={() => setPaymentMethod("Razorpay")}
                      className="mt-1 accent-brand-pink"
                    />
                    <div>
                      <span className="flex items-center gap-1.5 font-bold text-sm text-gray-800">
                        <CreditCard size={16} className="text-[#FF3F6C]" /> Pay Online (Razorpay)
                      </span>
                      <p className="text-xs text-gray-500 mt-1">Cards, UPI, Netbanking, or Wallet (Gets extra 5% off!)</p>
                    </div>
                  </label>

                  {/* Cash On Delivery Toggle */}
                  <label className={`flex items-start gap-4 p-4 border rounded-xl cursor-pointer transition-all ${
                    paymentMethod === "COD" ? "border-brand-pink bg-pink-50/30" : "border-gray-200 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="mt-1 accent-brand-pink"
                    />
                    <div>
                      <span className="flex items-center gap-1.5 font-bold text-sm text-gray-800">
                        <Landmark size={16} className="text-gray-600" /> Cash on Delivery (COD)
                      </span>
                      <p className="text-xs text-gray-500 mt-1">Pay with cash when package is delivered to your door.</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Checkout Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-8 flex items-center justify-center gap-2 py-4 bg-brand-charcoal hover:bg-black text-white font-semibold uppercase tracking-wider text-sm rounded-xl transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Processing Order..." : `Place Order — ${formatPrice(summary.total)}`}
              </button>
            </form>
          </div>

          {/* Cart Sidebar Summaries */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 shadow-sm">
              <h3 className="font-serif text-lg font-bold text-[#1a1916] mb-4">Items Summary</h3>
              
              <div className="max-h-60 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {items.map((item) => (
                  <div key={item._id} className="flex gap-3 items-center">
                    <div className="relative w-12 h-16 bg-gray-50 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover object-top"
                        sizes="50px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-gray-800 truncate">{item.product.name}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5 font-semibold uppercase">{item.product.brand}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Qty: {item.quantity} · Size: {item.selectedSize}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-gray-800">
                      {formatPrice(item.product.discountPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#F7F7F5] pt-4 mt-4 space-y-2 text-xs font-medium text-gray-500">
                <div className="flex justify-between">
                  <span>Items Value</span>
                  <span>{formatPrice(summary.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Product Savings</span>
                  <span className="text-green-600 font-semibold">- {formatPrice(summary.discount)}</span>
                </div>
                {summary.couponDiscount > 0 && (
                  <div className="flex justify-between">
                    <span>Coupon Applied ({couponCode})</span>
                    <span className="text-green-600 font-semibold">- {formatPrice(summary.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span>{summary.shippingCharge === 0 ? "FREE" : formatPrice(summary.shippingCharge)}</span>
                </div>
                <div className="border-t border-[#F7F7F5] pt-3 mt-3 flex justify-between text-sm font-bold text-[#1a1916]">
                  <span>Order Total</span>
                  <span className="text-base">{formatPrice(summary.total)}</span>
                </div>
              </div>
            </div>

            {/* Secure Checkouts Badge */}
            <div className="bg-[#FAFAF8] border border-dashed border-gray-200 rounded-xl p-4 flex items-start gap-3 text-xs text-gray-500 leading-relaxed">
              <ShieldCheck size={18} className="text-green-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-700">100% Safe Payments</p>
                <p className="mt-0.5">Your personal data is encrypted and secure checkout transactions are processed by certified gateways.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mock Razorpay Popup Payment Modal */}
      <AnimatePresence>
        {showMockGateway && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => handleSimulateMockPayment(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden z-10 border border-[#F0EFED] flex flex-col font-sans"
            >
              {/* Header */}
              <div className="bg-[#1C2038] text-white p-6 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#FF3F6C] rounded-xl flex items-center justify-center font-bold text-white tracking-widest text-lg">
                    S
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-wide">Shoppe Checkout</h3>
                    <p className="text-[11px] text-[#A6AFC8] mt-0.5">Mock Razorpay Integration</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSimulateMockPayment(false)}
                  className="text-[#A6AFC8] hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Order Info Bar */}
              <div className="bg-[#2A2E4B] text-white px-6 py-3 flex justify-between items-center text-xs">
                <span className="text-[#A6AFC8]">Order ID: {mockGatewayDetails?.razorpayOrder?.id}</span>
                <span className="font-bold text-sm text-[#00D0B6]">{formatPrice(summary.total)}</span>
              </div>

              {/* Body Content */}
              <div className="p-6 flex-1 space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center mx-auto text-brand-pink">
                    💳
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm">Simulate Online Payment Transaction</h4>
                  <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto">
                    The backend database is running in local mockup mode. Press the options below to verify checkout routing behaves correctly.
                  </p>
                </div>

                <div className="bg-[#FAFAF8] border border-gray-100 rounded-2xl p-4 text-xs space-y-2 text-gray-600 font-medium">
                  <div className="flex justify-between">
                    <span>Payee Name:</span>
                    <span className="text-gray-800 font-bold">{address.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prefill Contact:</span>
                    <span className="text-gray-800 font-bold">{address.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prefill Email:</span>
                    <span className="text-gray-800 font-bold">{user?.email}</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    onClick={() => handleSimulateMockPayment(true)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#00D0B6] hover:bg-[#00BCA4] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-lg shadow-[#00D0B6]/10"
                  >
                    <CheckCircle size={15} /> Simulate Success
                  </button>
                  <button
                    onClick={() => handleSimulateMockPayment(false)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 border border-gray-200 hover:bg-gray-50 text-gray-500 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
                  >
                    <AlertCircle size={15} /> Simulate Payment Failure
                  </button>
                </div>
              </div>

              {/* Secure Footer info */}
              <div className="bg-gray-50 border-t border-[#F0EFED] p-4 text-center text-[10px] text-[#A6AFC8] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                🔒 Secured by Mock Razorpay Security
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
