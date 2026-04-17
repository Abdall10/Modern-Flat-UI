"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Inactive";
}

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ✅ جلب بيانات المستخدم عند فتح الصفحة
  const fetchUser = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?id=${userId}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to fetch user");
      setUser(data);
    } catch (error) {
      console.error(error);
      toast.error("Error loading user data!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchUser();
  }, [userId]);

  // ✅ حفظ التعديلات
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/users?id=${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update user");
      }

      toast.success("User updated successfully!");
      router.push(`/dashboard/users/${userId}`);
    } catch (err) {
      console.error(err);
      toast.error("Error updating user!");
    } finally {
      setSaving(false);
    }
  };

  // ✅ تحديث بيانات النموذج
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUser((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-gray-500 animate-pulse">
        Loading user data...
      </div>
    );

  if (!user)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <h2 className="text-2xl font-semibold text-red-600 mb-2">User Not Found ⚠️</h2>
        <p className="text-gray-600 mb-4">
          The user you’re trying to edit doesn’t exist or was removed.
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
    <div className="max-w-2xl mx-auto bg-white shadow-md rounded-2xl p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">Edit User ✏️</h2>
        <button
          onClick={() => router.back()}
          className="text-gray-500 hover:text-primary transition"
        >
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Full Name</label>
          <input
            type="text"
            name="name"
            value={user.name}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={user.email}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
            required
          />
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Role</label>
          <select
            name="role"
            value={user.role}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
            required
          >
            <option value="">Select role...</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Editor">Editor</option>
            <option value="User">User</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">Status</label>
          <select
            name="status"
            value={user.status}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
          >
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full bg-primary text-white rounded-lg py-2 hover:bg-accent transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
