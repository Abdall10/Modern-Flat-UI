"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import DataTable from "@/components/DataTable";
import AddUserModal from "@/components/AddUserModal";
import ConfirmDialog from "@/components/ConfirmDialog";

interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Inactive";
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);

  // ✅ جلب المستخدمين من قاعدة البيانات
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load users");

      setUsers(data);
      setFilteredUsers(data);
    } catch (error) {
      console.error(error);
      toast.error("Error fetching users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ البحث في المستخدمين
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
    } else {
      const term = searchTerm.toLowerCase();
      setFilteredUsers(
        users.filter(
          (u) =>
            u.name.toLowerCase().includes(term) ||
            u.email.toLowerCase().includes(term) ||
            u.role.toLowerCase().includes(term)
        )
      );
    }
  }, [searchTerm, users]);

  // ✅ تعديل مستخدم
  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  // ✅ حذف مستخدم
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

  // ✅ إغلاق المودال بعد الحفظ
  const handleModalClose = (shouldRefresh?: boolean) => {
    setIsModalOpen(false);
    setEditingUser(null);
    if (shouldRefresh) fetchUsers();
  };

  return (
    <div className="space-y-6">
      {/* 🔹 Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-primary">Users Management 👥</h2>
          <p className="text-gray-500 text-sm">Manage, edit and add new users here.</p>
        </div>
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

      {/* 🔹 Search Bar */}
      <div className="flex justify-between items-center bg-white p-4 shadow rounded-xl">
        <input
          type="text"
          placeholder="Search by name, email, or role..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
        />
        <button
          onClick={fetchUsers}
          className="ml-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-600 transition"
        >
          Refresh
        </button>
      </div>

      {/* 🔹 Table */}
      <div className="bg-white p-6 shadow rounded-xl">
        {loading ? (
          <p className="text-gray-500">Loading users...</p>
        ) : filteredUsers.length > 0 ? (
          <DataTable data={filteredUsers} onEdit={handleEdit} onDelete={handleDeleteClick} />
        ) : (
          <p className="text-gray-500">No users found.</p>
        )}
      </div>

      {/* 🔹 Modals */}
      <AddUserModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        editingUser={editingUser}
      />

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
