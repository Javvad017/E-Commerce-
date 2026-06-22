"use client";

// ============================================================
// Page: Account Profile & Address Dashboard
// ============================================================

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, MapPin, Phone, Mail, Plus, Edit2, Trash2, Home, Briefcase, Info, Save, ShieldAlert } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { motion, AnimatePresence } from "framer-motion";
import { authService } from "@/services/authService";
import toast from "react-hot-toast";

interface Address {
  _id: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
  type: "home" | "work" | "other";
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUser, isLoading: authLoading } = useAuthStore();
  
  // Profile Form States
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  
  // Address List States
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  // Address Form States
  const [addressForm, setAddressForm] = useState({
    name: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    type: "home" as "home" | "work" | "other",
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error("Please sign in to view your profile");
      router.push("/auth/login?redirect=/account/profile");
    }
  }, [isAuthenticated, authLoading, router]);

  // Load user data
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
      loadAddresses();
    }
  }, [user]);

  const loadAddresses = async () => {
    try {
      const data = await authService.getAddresses();
      setAddresses(data);
    } catch (err) {
      console.error("Failed to load addresses", err);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData.name.trim()) {
      toast.error("Name is required");
      return;
    }

    setIsSavingProfile(true);
    try {
      // API call
      const res = await authService.updateProfile(profileData);
      if (res.success) {
        updateUser(res.user);
        toast.success("Profile updated successfully!");
      }
    } catch (err: any) {
      // fallback in mock mode
      updateUser(profileData);
      toast.success("Profile updated successfully (Mock Mode)!");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!addressForm.name.trim()) return toast.error("Recipient Name is required");
    if (!addressForm.phone.trim() || !/^\d{10}$/.test(addressForm.phone.trim())) return toast.error("Valid 10-digit Phone is required");
    if (!addressForm.addressLine1.trim()) return toast.error("Address Line 1 is required");
    if (!addressForm.city.trim()) return toast.error("City is required");
    if (!addressForm.state.trim()) return toast.error("State is required");
    if (!addressForm.pincode.trim() || !/^\d{6}$/.test(addressForm.pincode.trim())) return toast.error("6-digit Pincode is required");

    setIsSavingAddress(true);
    try {
      if (editingAddressId) {
        // Edit API call
        await authService.updateAddress(editingAddressId, addressForm);
        toast.success("Address updated successfully!");
      } else {
        // Add API call
        await authService.addAddress(addressForm);
        toast.success("New Address added successfully!");
      }
      
      // Reset form and reload
      setAddressForm({
        name: "",
        phone: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        pincode: "",
        country: "India",
        type: "home",
      });
      setShowAddressForm(false);
      setEditingAddressId(null);
      loadAddresses();
    } catch (err: any) {
      toast.error(err.message || "Failed to save address");
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleEditAddress = (addr: Address) => {
    setAddressForm({
      name: addr.name,
      phone: addr.phone,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || "",
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      country: addr.country,
      type: addr.type,
    });
    setEditingAddressId(addr._id);
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (addrId: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return;

    try {
      await authService.deleteAddress(addrId);
      toast.success("Address deleted successfully");
      loadAddresses();
    } catch (err) {
      toast.error("Failed to delete address");
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center container-app py-16">
        <div className="skeleton w-12 h-12 rounded-full mb-4" />
        <div className="skeleton h-6 w-32 mb-2" />
        <div className="skeleton h-4 w-48" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-10">
      <div className="container-app">
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#1a1916] mb-8">My Account</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Profile Details (Left) */}
          <div className="lg:col-span-5 bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8">
            <h2 className="font-serif text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <User size={20} className="text-brand-pink" /> Personal Profile
            </h2>
            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Your Name"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-semibold text-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={profileData.email}
                    disabled
                    placeholder="Email Address"
                    className="w-full bg-gray-100 border border-gray-150 rounded-xl pl-12 pr-4 py-3 text-sm outline-none font-semibold text-gray-500 cursor-not-allowed"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                  <Info size={10} /> Email address cannot be changed.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Phone Number</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="E.g., 9876543210"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 text-sm outline-none focus:border-brand-pink focus:bg-white transition-all font-semibold text-gray-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full flex items-center justify-center gap-2 py-3 bg-brand-charcoal hover:bg-black text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors disabled:opacity-50"
              >
                <Save size={14} /> {isSavingProfile ? "Saving Details..." : "Save Changes"}
              </button>
            </form>
          </div>

          {/* Address Book (Right) */}
          <div id="addresses" className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 md:p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-serif text-2xl font-semibold text-gray-800 flex items-center gap-2">
                  <MapPin size={20} className="text-brand-pink" /> Shipping Address Book
                </h2>
                {!showAddressForm && (
                  <button
                    onClick={() => {
                      setEditingAddressId(null);
                      setAddressForm({
                        name: "",
                        phone: "",
                        addressLine1: "",
                        addressLine2: "",
                        city: "",
                        state: "",
                        pincode: "",
                        country: "India",
                        type: "home",
                      });
                      setShowAddressForm(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-xl hover:border-brand-pink hover:text-brand-pink text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <Plus size={14} /> Add New
                  </button>
                )}
              </div>

              {/* Address Form */}
              <AnimatePresence>
                {showAddressForm && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border border-pink-100 bg-pink-50/10 rounded-2xl p-5 mb-8"
                  >
                    <h3 className="font-serif text-lg font-semibold text-gray-800 mb-4">
                      {editingAddressId ? "Edit Shipping Address" : "Add Shipping Address"}
                    </h3>
                    <form onSubmit={handleAddressSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Recipient Name</label>
                          <input
                            type="text"
                            value={addressForm.name}
                            onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                            required
                            placeholder="Name"
                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Phone Number</label>
                          <input
                            type="tel"
                            value={addressForm.phone}
                            onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                            required
                            placeholder="10-digit number"
                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Address Line 1</label>
                        <input
                          type="text"
                          value={addressForm.addressLine1}
                          onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                          required
                          placeholder="Flat/House No, Building name"
                          className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Address Line 2 (Optional)</label>
                        <input
                          type="text"
                          value={addressForm.addressLine2}
                          onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}
                          placeholder="Colony, Street, Landmark"
                          className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">City</label>
                          <input
                            type="text"
                            value={addressForm.city}
                            onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                            required
                            placeholder="City"
                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">State</label>
                          <input
                            type="text"
                            value={addressForm.state}
                            onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                            required
                            placeholder="State"
                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Pincode</label>
                          <input
                            type="text"
                            value={addressForm.pincode}
                            onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                            required
                            placeholder="Pincode"
                            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-brand-pink transition-all font-semibold text-gray-800"
                          />
                        </div>
                      </div>

                      {/* Type toggle */}
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Address Type</label>
                        <div className="flex gap-2">
                          {(["home", "work", "other"] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setAddressForm({ ...addressForm, type: t })}
                              className={`flex items-center gap-1.5 px-4 py-2 border rounded-xl text-xs font-semibold capitalize transition-all ${
                                addressForm.type === t
                                  ? "bg-brand-charcoal text-white border-brand-charcoal"
                                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              {t === "home" && <Home size={12} />}
                              {t === "work" && <Briefcase size={12} />}
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Form Actions */}
                      <div className="flex gap-2 pt-2">
                        <button
                          type="submit"
                          disabled={isSavingAddress}
                          className="flex-1 py-3 bg-brand-pink hover:bg-[#E02F5B] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors disabled:opacity-50"
                        >
                          {isSavingAddress ? "Saving..." : editingAddressId ? "Update Address" : "Save Address"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddressForm(false);
                            setEditingAddressId(null);
                          }}
                          className="px-5 py-3 border border-gray-200 hover:bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Address List */}
              {addresses.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-gray-100 rounded-2xl">
                  <MapPin size={32} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-gray-400">No shipping addresses saved yet.</p>
                  <p className="text-xs text-gray-400 mt-1">Add one now for a faster checkout experience.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="border border-[#F0EFED] rounded-2xl p-5 flex justify-between items-start gap-4 hover:border-gray-300 transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-gray-800">{addr.name}</span>
                          <span className="text-[10px] font-bold text-gray-400 bg-gray-50 border border-gray-150 uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                            {addr.type === "home" ? <Home size={10} /> : addr.type === "work" ? <Briefcase size={10} /> : <MapPin size={10} />}
                            {addr.type}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[9px] font-extrabold text-green-600 bg-green-50 border border-green-200 uppercase px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed max-w-md">
                          {addr.addressLine1}, {addr.addressLine2 && `${addr.addressLine2}, `}
                          {addr.city}, {addr.state} - <strong className="text-gray-700 font-semibold">{addr.pincode}</strong>
                        </p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Phone size={12} className="text-gray-400" /> {addr.phone}
                        </p>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleEditAddress(addr)}
                          className="p-2 text-gray-400 hover:text-brand-pink hover:bg-pink-50/50 rounded-xl transition-all"
                          aria-label="Edit address"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50/50 rounded-xl transition-all"
                          aria-label="Delete address"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Additional Info Box */}
            <div className="bg-white border border-[#F0EFED] rounded-2xl p-6 flex items-start gap-4">
              <div className="p-3 bg-pink-50 rounded-2xl text-brand-pink shrink-0">
                <ShieldAlert size={20} />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif font-bold text-gray-800 text-sm">Need Help with Delivery?</h4>
                <p className="text-xs text-gray-500 leading-relaxed pr-2">
                  Orders placed are dispatched within 24 hours. If you wish to redirect or cancel a pending delivery, reach our Customer Care portal or initiate requests in My Orders list.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
