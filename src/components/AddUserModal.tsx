"use client";

import { useState, useEffect } from "react";

interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Inactive";
}

interface AddUserModalProps {
  isOpen: boolean;
  onClose: (shouldRefresh?: boolean) => void;
  editingUser?: User | null; // ✅ نضيفها علشان نعرف إذا كان تعديل أو إضافة
}

export default function AddUserModal({
  isOpen,
  onClose,
  editingUser,
}: AddUserModalProps) {
  const isEditMode = Boolean(editingUser);

  const [formData, setFormData] = useState<User>({
    name: "",
    email: "",
    role: "User",
    status: "Active",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ✅ لو المستخدم موجود (يعني تعديل)، نملأ الفورم ببياناته
  useEffect(() => {
    if (editingUser) {
      setFormData(editingUser);
    } else {
      setFormData({ name: "", email: "", role: "User", status: "Active" });
    }
  }, [editingUser]);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value as string,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const method = isEditMode ? "PATCH" : "POST";

      const res = await fetch("/api/users", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok)
        throw new Error(isEditMode ? "Failed to update user" : "Failed to add user");

      setSuccess(isEditMode ? "User updated successfully!" : "User added successfully!");
      setTimeout(() => onClose(true), 600);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-primary mb-4">
          {isEditMode ? "Edit User" : "Add New User"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Name"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-accent outline-none"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-accent outline-none"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <select
            name="role"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-accent outline-none"
            value={formData.role}
            onChange={handleChange}
          >
            <option>User</option>
            <option>Admin</option>
            <option>Editor</option>
          </select>

          <select
            name="status"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-accent outline-none"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
          </select>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-600 text-sm">{success}</p>}

          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={() => onClose()}
              className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-accent transition"
            >
              {loading
                ? isEditMode
                  ? "Updating..."
                  : "Adding..."
                : isEditMode
                ? "Save Changes"
                : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
