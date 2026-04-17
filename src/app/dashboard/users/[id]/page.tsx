"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";

interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Inactive";
}

export default function UserDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params?.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ جلب بيانات المستخدم
  const fetchUser = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?id=${userId}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to load user");
      setUser(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load user data!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchUser();
  }, [userId]);

  // ✅ حذف المستخدم
  const handleDelete = async () => {
    const confirm = window.confirm("Are you sure you want to delete this user?");
    if (!confirm) return;

    try {
      const res = await fetch(`/api/users?id=${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete user");
      toast.success("User deleted successfully!");
      router.push("/dashboard/users");
    } catch (err) {
      toast.error("Error deleting user!");
    }
  };

  // ✅ الانتقال للتعديل
  const handleEdit = () => {
    router.push(`/dashboard/users/${userId}/edit`);
  };

  // ✅ ألوان الحالة
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Inactive":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-gray-500 animate-pulse">
        Loading user details...
      </div>
    );

  if (!user)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <h2 className="text-2xl font-semibold text-red-600 mb-2">User Not Found ⚠️</h2>
        <p className="text-gray-600 mb-4">
          The user you’re looking for doesn’t exist or was deleted.
        </p>
        <button
          onClick={() => router.push("/dashboard/users")}
          className="bg-primary hover:bg-accent text-white px-4 py-2 rounded-lg transition"
        >
          Back to Users
        </button>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto bg-white shadow-md rounded-2xl p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">User Details</h2>
        <button
          onClick={() => router.push("/dashboard/users")}
          className="text-gray-500 hover:text-primary transition"
        >
          ← Back
        </button>
      </div>

      {/* Avatar + Info */}
      <div className="flex flex-col md:flex-row items-center gap-6 border-b pb-6">
        <img
          src={`https://i.pravatar.cc/150?img=${user.id}`}
          alt={user.name}
          className="w-32 h-32 rounded-full border-4 border-gray-100 object-cover shadow"
        />
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{user.name}</h3>
          <p className="text-gray-600">{user.email}</p>
          <p className="text-sm text-gray-500 mt-1">
            Role: <span className="font-medium text-primary">{user.role}</span>
          </p>
          <p className="mt-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                user.status
              )}`}
            >
              {user.status}
            </span>
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4 justify-center md:justify-start">
        <button
          onClick={handleEdit}
          className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-accent transition"
        >
          ✏️ Edit User
        </button>
        <button
          onClick={handleDelete}
          className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600 transition"
        >
          🗑️ Delete
        </button>
      </div>

      {/* Extra Info */}
      <div className="pt-6 border-t">
        <h4 className="text-lg font-semibold text-gray-700 mb-3">
          Additional Information
        </h4>
        <ul className="space-y-2 text-gray-600 text-sm">
          <li>
            <strong>Joined:</strong> {new Date().toLocaleDateString()}
          </li>
          <li>
            <strong>Last Activity:</strong> {new Date().toLocaleTimeString()}
          </li>
          <li>
            <strong>User ID:</strong> #{user.id}
          </li>
        </ul>
      </div>
    </div>
  );
}
