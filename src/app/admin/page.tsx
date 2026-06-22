"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  ArrowUpRight, 
  DollarSign,
  ChevronRight,
  RefreshCw,
  Package
} from "lucide-react";
import { adminService, type AdminStats } from "@/services/adminService";
import { useAuthStore } from "@/store/authStore";

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; val: number; date: string } | null>(null);

  const fetchStats = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await adminService.getAdminStats();
      setStats(data);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-neutral-200 rounded animate-pulse"></div>
          <div className="h-10 w-24 bg-neutral-200 rounded animate-pulse"></div>
        </div>

        {/* Cards Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between">
                <div className="h-4 w-24 bg-neutral-200 rounded animate-pulse"></div>
                <div className="h-8 w-8 bg-neutral-200 rounded-full animate-pulse"></div>
              </div>
              <div className="h-6 w-20 bg-neutral-200 rounded animate-pulse"></div>
            </div>
          ))}
        </div>

        {/* Charts & Activity Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[350px] bg-white border border-neutral-200 rounded-2xl p-6">
            <div className="h-6 w-32 bg-neutral-200 rounded animate-pulse mb-4"></div>
            <div className="h-[250px] bg-neutral-100 rounded-xl animate-pulse"></div>
          </div>
          <div className="h-[350px] bg-white border border-neutral-200 rounded-2xl p-6">
            <div className="h-6 w-32 bg-neutral-200 rounded animate-pulse mb-4"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-12 bg-neutral-100 rounded-lg animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  // Calculate coordinates for the SVG Line Chart (Revenue Trend)
  const chartWidth = 600;
  const chartHeight = 200;
  const paddingX = 40;
  const paddingY = 20;

  const maxRevenue = Math.max(...stats.salesTrend.map(d => d.revenue), 1000);
  const dataPoints = stats.salesTrend.map((d, index) => {
    const x = paddingX + (index * (chartWidth - paddingX * 2)) / (stats.salesTrend.length - 1);
    const y = chartHeight - paddingY - (d.revenue / maxRevenue) * (chartHeight - paddingY * 2);
    return { x, y, val: d.revenue, date: d.date };
  });

  // Construct path string for the line
  const linePath = dataPoints.reduce((path, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
  }, "");

  // Construct path string for the gradient area under the line
  const areaPath = dataPoints.length > 0 
    ? `${linePath} L ${dataPoints[dataPoints.length - 1].x} ${chartHeight - paddingY} L ${dataPoints[0].x} ${chartHeight - paddingY} Z`
    : "";

  return (
    <div className="space-y-8">
      {/* Top Banner Dashboard Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Workspace Dashboard</h1>
          <p className="text-neutral-500 text-sm">Real-time platform sales overview, inventory logs, and tracking logs.</p>
        </div>
        <div>
          <button
            onClick={() => fetchStats(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-sm font-semibold transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Updating..." : "Refresh Stats"}
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card: Sales */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full group-hover:scale-110 transition duration-300 pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-neutral-500">Gross Revenue</span>
            <div className="w-9 h-9 bg-primary/10 text-primary border border-primary/10 rounded-xl flex items-center justify-center">
              <DollarSign size={18} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">₹{stats.totalSales.toLocaleString("en-IN")}</p>
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-emerald-600 font-medium">
            <TrendingUp size={14} />
            <span>+12.4% vs last week</span>
          </div>
        </div>

        {/* Card: Orders */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full group-hover:scale-110 transition duration-300 pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-neutral-500">Total Orders</span>
            <div className="w-9 h-9 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl flex items-center justify-center">
              <ShoppingBag size={18} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">{stats.totalOrders}</p>
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-emerald-600 font-medium">
            <TrendingUp size={14} />
            <span>+8.2% new transactions</span>
          </div>
        </div>

        {/* Card: Customers */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-50 rounded-bl-full group-hover:scale-110 transition duration-300 pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-neutral-500">Active Customers</span>
            <div className="w-9 h-9 bg-sky-50 text-sky-600 border border-sky-100 rounded-xl flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">{stats.totalCustomers}</p>
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-neutral-500">
            <span>Direct signup simulation</span>
          </div>
        </div>

        {/* Card: Low Stock Warnings */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full group-hover:scale-110 transition duration-300 pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-semibold text-neutral-500">Low Stock Alert</span>
            <div className="w-9 h-9 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl flex items-center justify-center">
              <AlertTriangle size={18} />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">{stats.lowStockCount}</p>
          <div className="flex items-center gap-1.5 mt-2.5 text-xs font-medium">
            {stats.lowStockCount > 0 ? (
              <span className="text-amber-600 flex items-center gap-1">Requires immediate restock</span>
            ) : (
              <span className="text-emerald-600">All products well stocked</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Charts & Distribution Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart Panel */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Revenue Performance</h2>
              <p className="text-xs text-neutral-500">Daily retail transaction totals over the last 7 days</p>
            </div>
            <span className="text-xs font-semibold bg-neutral-100 text-neutral-600 py-1 px-3 rounded-full">Past 7 Days</span>
          </div>

          {/* SVG Line Chart */}
          <div className="relative w-full overflow-hidden">
            <svg 
              viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
              className="w-full h-auto overflow-visible"
              onMouseLeave={() => setHoveredPoint(null)}
            >
              {/* Definitions for gradients */}
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF3F6C" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#FF3F6C" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="#E5E5E5" strokeWidth={0.75} strokeDasharray="4 4" />
              <line x1={paddingX} y1={chartHeight / 2} x2={chartWidth - paddingX} y2={chartHeight / 2} stroke="#E5E5E5" strokeWidth={0.75} strokeDasharray="4 4" />
              <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="#E5E5E5" strokeWidth={0.75} />

              {/* Area fill */}
              {areaPath && <path d={areaPath} fill="url(#chartGlow)" />}

              {/* Line path */}
              {linePath && (
                <path 
                  d={linePath} 
                  fill="none" 
                  stroke="#FF3F6C" 
                  strokeWidth={2.5} 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
              )}

              {/* Interactive Dots & Guide Lines */}
              {dataPoints.map((p, idx) => (
                <g key={idx}>
                  {/* Vertical hover guide line */}
                  {hoveredPoint?.date === p.date && (
                    <line 
                      x1={p.x} 
                      y1={paddingY} 
                      x2={p.x} 
                      y2={chartHeight - paddingY} 
                      stroke="#FF3F6C" 
                      strokeWidth={1} 
                      strokeDasharray="2 2"
                    />
                  )}

                  {/* Outer glow on hover */}
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r={hoveredPoint?.date === p.date ? 8 : 0} 
                    fill="#FF3F6C" 
                    fillOpacity={0.2} 
                    className="transition-all duration-150"
                  />
                  
                  {/* Inner dot */}
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r={hoveredPoint?.date === p.date ? 5 : 3.5} 
                    fill={hoveredPoint?.date === p.date ? "#FF3F6C" : "#FFFFFF"} 
                    stroke="#FF3F6C" 
                    strokeWidth={2}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setHoveredPoint(p)}
                  />
                </g>
              ))}

              {/* X Axis Labels */}
              {dataPoints.map((p, idx) => (
                <text 
                  key={idx} 
                  x={p.x} 
                  y={chartHeight - 4} 
                  textAnchor="middle" 
                  fill="#737373" 
                  fontSize={10} 
                  className="font-medium"
                >
                  {p.date}
                </text>
              ))}
            </svg>

            {/* Custom Hover HTML Tooltip */}
            {hoveredPoint && (
              <div 
                className="absolute z-10 bg-neutral-900 text-white p-2.5 rounded-lg shadow-xl text-[11px] border border-neutral-800 pointer-events-none"
                style={{ 
                  left: `${(hoveredPoint.x / chartWidth) * 100}%`, 
                  top: `${(hoveredPoint.y / chartHeight) * 100 - 45}%`,
                  transform: "translateX(-50%)"
                }}
              >
                <p className="font-semibold text-neutral-400">{hoveredPoint.date}</p>
                <p className="font-bold text-[12px] text-white">₹{hoveredPoint.val.toLocaleString("en-IN")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Category Distribution Panel */}
        <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900">Inventory Allocation</h2>
            <p className="text-xs text-neutral-500 mb-6">Stock volume & retail value by collection segment</p>
          </div>

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {stats.categoryDistribution.map((cat, i) => {
              const maxVal = Math.max(...stats.categoryDistribution.map(c => c.value), 1000);
              const percentage = Math.round((cat.value / maxVal) * 100);
              
              // Custom colors per category
              const colors = [
                "bg-rose-500", "bg-indigo-500", "bg-emerald-500", "bg-amber-500"
              ];
              const color = colors[i % colors.length];

              return (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-neutral-700">{cat.category} ({cat.count})</span>
                    <span className="text-neutral-900">₹{cat.value.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${color} rounded-full transition-all duration-1000`} 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-neutral-100 mt-4 text-[10px] text-neutral-400 flex items-center justify-between">
            <span>Totals include live + local stock values</span>
            <span>{stats.totalProducts} active SKUs</span>
          </div>
        </div>
      </div>

      {/* Recent Activity Logs / Orders Table */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900">System Activity Logs</h2>
            <p className="text-xs text-neutral-500">Live order logs, product updates, and tracking audits</p>
          </div>
          <Link 
            href="/admin/orders" 
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            Manage Orders <ChevronRight size={14} />
          </Link>
        </div>

        <div className="divide-y divide-neutral-100">
          {stats.recentActivity.map((act) => (
            <div key={act.id} className="p-5 flex items-start gap-4 hover:bg-neutral-50/50 transition">
              <div className={`p-2 rounded-xl flex-shrink-0 ${
                act.type === "order" 
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                  : act.type === "product"
                    ? "bg-amber-50 text-amber-600 border border-amber-100"
                    : "bg-indigo-50 text-indigo-600 border border-indigo-100"
              }`}>
                {act.type === "order" ? (
                  <ShoppingBag size={15} />
                ) : act.type === "product" ? (
                  <Package size={15} />
                ) : (
                  <Users size={15} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-800 leading-normal">{act.message}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-neutral-400">{act.time}</span>
                  <span className="text-[10px] text-neutral-300">•</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400">{act.type}</span>
                </div>
              </div>
              <Link 
                href={act.type === "order" ? "/admin/orders" : "/admin/products"}
                className="text-xs font-bold text-neutral-400 hover:text-neutral-900 p-1 rounded hover:bg-neutral-100 transition self-center"
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
