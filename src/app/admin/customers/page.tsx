"use client";

import { useEffect, useState } from "react";
import { 
  Search, 
  User, 
  Mail, 
  Calendar, 
  Trash2, 
  CheckCircle2, 
  ShieldAlert,
  Shield,
  Users
} from "lucide-react";
import toast from "react-hot-toast";
import { adminService } from "@/services/adminService";
import type { User as UserType } from "@/types/user";

export default function AdminCustomers() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (error) {
      toast.error("Failed to query customer directory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDeleteUser = async (id: string, name: string) => {
    if (id === "u_admin") {
      return toast.error("Primary Administrator account cannot be deleted!");
    }
    if (!window.confirm(`Are you sure you want to delete account "${name}"? This action is permanent.`)) return;

    try {
      await adminService.deleteUser(id);
      toast.success("Account deleted successfully");
      loadUsers();
    } catch (error) {
      toast.error("Failed to delete user account");
    }
  };

  // Filtered Users List
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                          u.email.toLowerCase().includes(search.toLowerCase()) ||
                          u._id.includes(search);
    
    const matchesRole = roleFilter === "all" || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // KPI calculations
  const totalUsersCount = users.length;
  const verifiedCount = users.filter(u => u.isVerified).length;
  const adminsCount = users.filter(u => u.role === "admin").length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div>
        <h1 className="text-xl font-extrabold text-neutral-900 tracking-tight">Customer Accounts Directory</h1>
        <p className="text-neutral-500 text-xs mt-0.5">Audit registered profiles, verify credentials, and manage admin access roles.</p>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-neutral-50 text-neutral-700 border border-neutral-100 rounded-xl">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase">Total Accounts</p>
            <p className="text-xl font-extrabold text-neutral-900 mt-0.5">{totalUsersCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:border-l sm:border-neutral-100 sm:pl-6">
          <div className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase">Verified Profiles</p>
            <p className="text-xl font-extrabold text-neutral-900 mt-0.5">{verifiedCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:border-l sm:border-neutral-100 sm:pl-6">
          <div className="p-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl">
            <Shield size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase">Staff / Admins</p>
            <p className="text-xl font-extrabold text-neutral-900 mt-0.5">{adminsCount}</p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm">
        {/* Search */}
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search accounts by name or email ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:outline-none focus:border-primary text-sm transition placeholder-neutral-400 bg-neutral-50/50"
          />
        </div>

        {/* Role Filter */}
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="py-2.5 pl-3 pr-8 border border-neutral-200 rounded-xl text-xs bg-white font-medium text-neutral-700 outline-none focus:border-primary cursor-pointer"
        >
          <option value="all">All Roles</option>
          <option value="user">Customers</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      {/* Customer Directory Table */}
      {loading ? (
        <div className="bg-white border border-neutral-200 rounded-2xl h-80 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <span className="text-neutral-400 text-xs">Querying account lists...</span>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-2xl py-16 text-center">
          <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400 mb-4">
            <User size={22} className="text-neutral-400" />
          </div>
          <h3 className="font-bold text-neutral-800 text-sm">No Accounts Found</h3>
          <p className="text-xs text-neutral-400 mt-1">Reset your searches to list all system users.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-neutral-50/70 text-[11px] font-bold text-neutral-500 uppercase tracking-wider border-b border-neutral-200">
                  <th className="py-4 px-6">Customer Details</th>
                  <th className="py-4 px-6">Account ID</th>
                  <th className="py-4 px-6">Created On</th>
                  <th className="py-4 px-6">Access Role</th>
                  <th className="py-4 px-6">OTP Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredUsers.map((u) => {
                  const isAdmin = u.role === "admin";
                  const joinDate = new Date(u.createdAt).toLocaleDateString("en-IN", { 
                    year: 'numeric', month: 'short', day: 'numeric' 
                  });

                  return (
                    <tr key={u._id} className="hover:bg-neutral-50/50 transition">
                      {/* Name & Avatar */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-neutral-100 text-primary border border-neutral-200 flex items-center justify-center font-bold text-sm">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-neutral-900 truncate max-w-[180px]">{u.name}</p>
                            <div className="flex items-center gap-1 mt-0.5 text-neutral-400">
                              <Mail size={11} />
                              <span className="text-[10px] font-medium truncate max-w-[150px]">{u.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      {/* ID */}
                      <td className="py-4 px-6 text-xs font-mono text-neutral-500">
                        {u._id.substring(0, 8).toUpperCase()}
                      </td>
                      {/* Date */}
                      <td className="py-4 px-6 text-neutral-500 font-medium text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-neutral-400" />
                          <span>{joinDate}</span>
                        </div>
                      </td>
                      {/* Role */}
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 py-0.5 px-2.5 rounded-full text-[10px] font-bold uppercase ${
                          isAdmin 
                            ? "bg-indigo-50 text-indigo-600 border border-indigo-100" 
                            : "bg-neutral-100 text-neutral-600 border border-neutral-200"
                        }`}>
                          {isAdmin ? (
                            <>
                              <Shield size={10} /> Admin
                            </>
                          ) : (
                            "Customer"
                          )}
                        </span>
                      </td>
                      {/* Verification status */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${u.isVerified ? "bg-emerald-500" : "bg-neutral-400"}`} />
                          <span className={`text-xs font-semibold ${u.isVerified ? "text-emerald-600" : "text-neutral-500"}`}>
                            {u.isVerified ? "Verified" : "Unverified"}
                          </span>
                        </div>
                      </td>
                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        {isAdmin ? (
                          <span className="text-[10px] font-bold text-neutral-400 tracking-wider uppercase">System Account</span>
                        ) : (
                          <button
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            className="p-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:text-red-500 hover:border-red-100 transition cursor-pointer"
                            title="Delete Account"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </td>
                    </tr>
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
