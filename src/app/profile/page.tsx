"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
  });

  // ✅ جلب بيانات المستخدم عند فتح الصفحة
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setForm((f) => ({
            ...f,
            name: data.user.name,
            email: data.user.email,
          }));
        } else {
          toast.error("Failed to load user info");
        }
      } catch {
        toast.error("Network error");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // ✅ عند تغيير القيم داخل الفورم
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ حفظ التعديلات
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Update failed");

      toast.success("Profile updated successfully!");

      // ✅ تحديث الاسم فورًا في الـ Navbar بدون refresh
      document.cookie = `token=${data.token}; path=/; SameSite=Strict`;

      setUser((u) => (u ? { ...u, name: form.name, email: form.email } : null));
      setForm({ ...form, currentPassword: "", newPassword: "" });
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
      else toast.error("Something went wrong");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-500">
        Loading profile...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
      <form
        onSubmit={handleUpdate}
        className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md space-y-6 border border-gray-100"
      >
        <h2 className="text-2xl font-bold text-center text-primary">
          My Profile 👤
        </h2>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Full Name
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Email Address
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none"
            required
          />
        </div>

        {/* Password update */}
        <div className="border-t pt-4">
          <p className="text-sm text-gray-500 mb-2">
            Change Password (optional)
          </p>
          <input
            type="password"
            name="currentPassword"
            placeholder="Current Password"
            value={form.currentPassword}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-2 focus:ring-2 focus:ring-accent focus:outline-none"
          />
          <input
            type="password"
            name="newPassword"
            placeholder="New Password"
            value={form.newPassword}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={updating}
          className="w-full bg-primary text-white rounded-lg py-2 hover:bg-accent transition disabled:opacity-50"
        >
          {updating ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
