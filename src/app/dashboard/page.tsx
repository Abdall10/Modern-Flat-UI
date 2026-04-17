"use client";

import { useState, useEffect } from "react";
import StatCard from "@/components/StatCard";
import ChartPlaceholder from "@/components/ChartPlaceholder";
import DataTable from "@/components/DataTable";
import GraphPlaceholder from "@/components/GraphPlaceholder";
import AddUserModal from "@/components/AddUserModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import TopPerformingUsers from "@/components/TopPerformingUsers";
import toast from "react-hot-toast";
import RevenueBreakdown from "@/components/RevenueBreakdown";

// نوع بيانات المستخدم النهائي
interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Inactive";
}

// نوع البيانات اللي جايه من API
interface ApiUser {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ للحذف
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);

  // جلب البيانات من API
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data: ApiUser[] = await res.json();

      const mappedUsers: User[] = data.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status as "Active" | "Pending" | "Inactive",
      }));

      setUsers(mappedUsers);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleModalClose = (shouldRefresh?: boolean) => {
    setIsModalOpen(false);
    setEditingUser(null);
    if (shouldRefresh) {
      fetchUsers();
      toast.success("Changes saved successfully!");
    }
  };

  const handleDeleteClick = (id?: number) => {
    if (!id) return;
    setUserToDelete(id);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    try {
      const res = await fetch(`/api/users?id=${userToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete user");
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete));
      toast.success("User deleted successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Error deleting user!");
    } finally {
      setConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  // ===== بيانات ديناميكية للمخططات والـ Stats =====
  const totalSales = users.reduce(
    (acc) => acc + Math.floor(Math.random() * 1000 + 500),
    0
  );
  const totalRevenue = users.reduce(
    (acc) => acc + Math.floor(Math.random() * 500 + 50),
    0
  );

  const weeklySales = users.length
    ? users.map(() => Math.floor(Math.random() * 100))
    : [40, 70, 55, 90, 60, 75, 50];

  const monthlyPerformance = users.length
    ? users.map(() => Math.floor(Math.random() * 100))
    : [30, 50, 60, 40, 70, 80];

  return (
    <div className="space-y-6 relative">
      {/* === Stats Section === */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Users" value={users.length} />
        <StatCard title="Sales" value={`$${totalSales.toLocaleString()}`} />
        <StatCard title="Revenue" value={`$${totalRevenue.toLocaleString()}`} />
      </div>

      {/* === Charts === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 shadow-md hover:shadow-lg rounded-xl transition">
          <h3 className="text-xl font-semibold mb-4 text-primary">Analytics Overview</h3>
          <ChartPlaceholder
            salesData={weeklySales}
            labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
          />
        </div>

        <div className="bg-white p-6 shadow-md hover:shadow-lg rounded-xl transition">
          <h3 className="text-xl font-semibold mb-4 text-primary">Performance Metrics</h3>
          <GraphPlaceholder monthlyData={monthlyPerformance} />
        </div>
      </div>

      {/* === Top Performing Users + Revenue Breakdown === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopPerformingUsers users={users} />
          <RevenueBreakdown users={users} />
      </div>


      {/* === Users Table === */}
      <div className="bg-white p-6 shadow-md hover:shadow-lg rounded-xl relative overflow-visible transition">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-primary">Recent Users</h3>
          <button
            onClick={() => {
              setEditingUser(null);
              setIsModalOpen(true);
            }}
            className="bg-primary hover:bg-accent text-white px-4 py-2 rounded-lg shadow-md transition-all cursor-pointer"
          >
            + Add User
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading users...</p>
        ) : users.length > 0 ? (
          <DataTable data={users} onEdit={handleEdit} onDelete={handleDeleteClick} />
        ) : (
          <p className="text-gray-500">No users found.</p>
        )}
      </div>

      {/* === Add/Edit User Modal === */}
      <AddUserModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        editingUser={editingUser}
      />

      {/* ✅ Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
