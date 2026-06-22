"use client";

import { useEffect, useState } from "react";
import { 
  Search, 
  Eye, 
  MapPin, 
  Phone, 
  Calendar, 
  CreditCard,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  AlertCircle,
  PackageOpen
} from "lucide-react";
import toast from "react-hot-toast";
import { adminService } from "@/services/adminService";
import type { Order } from "@/types/order";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
type OrderStatus = typeof STATUSES[number];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Expanded Order row ID
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllOrders();
      // Sort orders by newest first
      const sorted = [...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(sorted);
    } catch (error) {
      toast.error("Failed to query order records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, newStatus);
      toast.success(`Order status advanced to ${newStatus}`);
      loadOrders();
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  const toggleRow = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <span className="inline-flex py-1 px-2.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200 text-[10px] font-bold uppercase tracking-wider">Pending</span>;
      case "processing":
        return <span className="inline-flex py-1 px-2.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold uppercase tracking-wider">Processing</span>;
      case "shipped":
        return <span className="inline-flex py-1 px-2.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100 text-[10px] font-bold uppercase tracking-wider">Shipped</span>;
      case "delivered":
        return <span className="inline-flex py-1 px-2.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">Delivered</span>;
      case "cancelled":
        return <span className="inline-flex py-1 px-2.5 rounded-full bg-red-50 text-red-600 border border-red-100 text-[10px] font-bold uppercase tracking-wider">Cancelled</span>;
      default:
        return null;
    }
  };

  // Filtered Orders List
  const filteredOrders = orders.filter(o => {
    const customerName = typeof o.user === "object" ? o.user?.name || "" : "";
    const customerEmail = typeof o.user === "object" ? o.user?.email || "" : "";
    const addressName = o.shippingAddress?.name || "";
    
    const matchesSearch = o._id.toLowerCase().includes(search.toLowerCase()) || 
                          customerName.toLowerCase().includes(search.toLowerCase()) ||
                          customerEmail.toLowerCase().includes(search.toLowerCase()) ||
                          addressName.toLowerCase().includes(search.toLowerCase()) ||
                          o.shippingAddress?.city.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || o.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div>
        <h1 className="text-xl font-extrabold text-neutral-900 tracking-tight">Master Order Logs</h1>
        <p className="text-neutral-500 text-xs mt-0.5">Fulfill shipments, audit invoices, and advance milestone delivery logs.</p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm">
        {/* Search */}
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search by Order ID, customer name, email, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:border-primary text-sm transition placeholder-neutral-400 bg-neutral-50/50"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="py-2.5 pl-3 pr-8 border border-neutral-200 rounded-xl text-xs bg-white font-medium text-neutral-700 outline-none focus:border-primary"
        >
          <option value="all">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Logs Table */}
      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl h-80 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <span className="text-neutral-400 text-xs">Loading transaction records...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl py-16 text-center">
          <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400 mb-4">
            <PackageOpen size={22} />
          </div>
          <h3 className="font-bold text-neutral-800 text-sm">No Orders Found</h3>
          <p className="text-xs text-neutral-400 mt-1">Reset filters to view other transactions.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-neutral-50/70 text-[11px] font-bold text-neutral-500 uppercase tracking-wider border-b border-neutral-200">
                  <th className="py-4 px-6 w-10"></th>
                  <th className="py-4 px-6">Order ID</th>
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Total Amount</th>
                  <th className="py-4 px-6">Milestone Status</th>
                  <th className="py-4 px-6">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredOrders.map((o) => {
                  const isExpanded = expandedId === o._id;
                  const customerName = typeof o.user === "object" ? o.user?.name : "Guest User";
                  const customerEmail = typeof o.user === "object" ? o.user?.email : "guest@shoppe.com";
                  const orderDate = new Date(o.createdAt).toLocaleDateString("en-IN", { 
                    year: 'numeric', month: 'short', day: 'numeric' 
                  });

                  return (
                    <>
                      {/* Standard row */}
                      <tr 
                        key={o._id} 
                        className={`hover:bg-neutral-50/50 transition cursor-pointer ${isExpanded ? "bg-neutral-50/40" : ""}`}
                        onClick={() => toggleRow(o._id)}
                      >
                        <td className="py-4 px-6 text-center">
                          {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </td>
                        <td className="py-4 px-6 font-mono text-xs font-bold text-neutral-800">
                          #{o._id.substring(o._id.length - 8).toUpperCase()}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="font-bold text-neutral-900">{customerName}</span>
                            <span className="text-[10px] text-neutral-400 font-medium truncate max-w-[150px]">{customerEmail}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-neutral-500 font-medium text-xs">
                          {orderDate}
                        </td>
                        <td className="py-4 px-6 font-bold text-neutral-900">
                          ₹{o.totalPrice.toLocaleString("en-IN")}
                        </td>
                        <td className="py-4 px-6" onClick={(e) => e.stopPropagation()}>
                          {/* Inline Dropdown Changer */}
                          <div className="relative inline-block">
                            <select
                              value={o.orderStatus}
                              onChange={(e) => handleStatusChange(o._id, e.target.value as OrderStatus)}
                              className="py-1 px-2.5 pr-8 border border-neutral-200 rounded-lg text-xs font-semibold bg-white text-neutral-700 outline-none focus:border-primary appearance-none cursor-pointer relative"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500" />
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex flex-col gap-0.5">
                            <span className={`inline-flex items-center gap-1 w-fit py-0.5 px-2 rounded-full text-[9px] font-bold uppercase ${
                              o.isPaid 
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                                : "bg-amber-50 text-amber-600 border border-amber-100"
                            }`}>
                              {o.isPaid ? "Paid" : "Unpaid"}
                            </span>
                            <span className="text-[9px] text-neutral-400 font-medium font-sans uppercase tracking-wider">{o.paymentMethod}</span>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Details Row */}
                      {isExpanded && (
                        <tr className="bg-neutral-50/20 border-b border-neutral-200">
                          <td colSpan={7} className="py-6 px-12">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                              {/* Left column: Items list */}
                              <div className="md:col-span-2 space-y-4">
                                <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">Order Items</h4>
                                <div className="space-y-3 bg-white border border-neutral-100 p-4 rounded-2xl shadow-sm">
                                  {o.orderItems.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between gap-4 py-2 border-b border-neutral-50 last:border-0">
                                      <div className="flex items-center gap-3">
                                        <img
                                          src={item.image}
                                          alt={item.name}
                                          className="w-10 h-12 object-cover rounded border border-neutral-100 bg-neutral-50"
                                        />
                                        <div>
                                          <p className="font-bold text-neutral-900 text-xs">{item.name}</p>
                                          <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                                            Size: {item.size} • Color: {item.color}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="text-right text-xs">
                                        <p className="font-bold text-neutral-900">₹{item.price} x {item.quantity}</p>
                                        <p className="text-[10px] text-neutral-400">Total: ₹{item.price * item.quantity}</p>
                                      </div>
                                    </div>
                                  ))}
                                  
                                  {/* Subtotals breakdown */}
                                  <div className="pt-3 border-t border-neutral-100 space-y-1.5 text-xs text-neutral-500 font-medium">
                                    <div className="flex justify-between">
                                      <span>Subtotal:</span>
                                      <span>₹{o.itemsPrice}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>GST / Tax:</span>
                                      <span>₹{o.taxPrice}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Shipping:</span>
                                      <span>₹{o.shippingPrice === 0 ? "Free" : `₹${o.shippingPrice}`}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-neutral-900 pt-1 border-t border-neutral-50">
                                      <span>Grand Total:</span>
                                      <span>₹{o.totalPrice}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Right column: Shipping & Payment Address */}
                              <div className="space-y-5">
                                <div className="space-y-2.5">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">Shipping Details</h4>
                                  <div className="bg-white border border-neutral-100 p-4 rounded-2xl shadow-sm space-y-3 text-xs">
                                    <div className="flex items-start gap-2.5">
                                      <MapPin size={15} className="text-neutral-400 mt-0.5 flex-shrink-0" />
                                      <div>
                                        <p className="font-bold text-neutral-800">{o.shippingAddress.name}</p>
                                        <p className="text-neutral-500 mt-0.5 leading-relaxed">
                                          {o.shippingAddress.addressLine1}
                                          {o.shippingAddress.addressLine2 && `, ${o.shippingAddress.addressLine2}`}
                                          <br />
                                          {o.shippingAddress.city}, {o.shippingAddress.state} - {o.shippingAddress.pincode}
                                          <br />
                                          {o.shippingAddress.country}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2.5 pt-2 border-t border-neutral-50">
                                      <Phone size={15} className="text-neutral-400 flex-shrink-0" />
                                      <span className="text-neutral-600 font-semibold">{o.shippingAddress.phone}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-2.5">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">Payment & Transaction Audit</h4>
                                  <div className="bg-white border border-neutral-100 p-4 rounded-2xl shadow-sm space-y-2.5 text-xs">
                                    <div className="flex items-center justify-between">
                                      <span className="text-neutral-400 font-medium">Gateway:</span>
                                      <span className="font-bold text-neutral-700">{o.paymentMethod}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-neutral-400 font-medium">Status:</span>
                                      <span className={`font-bold ${o.isPaid ? "text-emerald-600" : "text-amber-600"}`}>
                                        {o.isPaid ? `Paid (${new Date(o.paidAt || "").toLocaleDateString()})` : "Awaiting payment"}
                                      </span>
                                    </div>
                                    {o.paymentResult?.razorpayPaymentId && (
                                      <div className="flex flex-col gap-0.5 pt-1.5 border-t border-neutral-50">
                                        <span className="text-neutral-400 font-medium">Razorpay ID:</span>
                                        <span className="font-mono text-[10px] text-neutral-600 break-all select-all font-semibold">
                                          {o.paymentResult.razorpayPaymentId}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
