"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("en");

  // ✅ لإدارة كلمة المرور
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // ✅ للصورة الشخصية
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // ✅ تحميل الإعدادات من localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const savedLang = localStorage.getItem("language");
    const savedImage = localStorage.getItem("profileImage");

    queueMicrotask(() => {
      if (savedTheme) setTheme(savedTheme);
      if (savedLang) setLanguage(savedLang);
      if (savedImage) setProfileImage(savedImage);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    });
  }, []);

  // ✅ تحديث الثيم
  const handleThemeChange = (value: string) => {
    setTheme(value);
    localStorage.setItem("theme", value);
    document.documentElement.classList.toggle("dark", value === "dark");
    toast.success(`Theme switched to ${value === "dark" ? "Dark" : "Light"} Mode`);
  };

  // ✅ تحديث اللغة
  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    localStorage.setItem("language", value);
    toast.success(
      `Language set to ${value === "ar" ? "Arabic" : value === "de" ? "German" : "English"}`
    );
  };

  // ✅ تغيير كلمة المرور
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");

      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err instanceof Error) toast.error(err.message);
      else toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ رفع الصورة
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setProfileImage(base64);
      localStorage.setItem("profileImage", base64);
      toast.success("Profile picture updated!");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen dark:bg-gray-900 transition-colors space-y-10">
      <h1 className="text-3xl font-bold text-primary dark:text-white">⚙️ Settings</h1>

      {/* 🌙 Theme Settings */}
      <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow transition-colors">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
          Theme Preferences
        </h2>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
            <input
              type="radio"
              name="theme"
              value="light"
              checked={theme === "light"}
              onChange={(e) => handleThemeChange(e.target.value)}
            />
            Light
          </label>
          <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
            <input
              type="radio"
              name="theme"
              value="dark"
              checked={theme === "dark"}
              onChange={(e) => handleThemeChange(e.target.value)}
            />
            Dark
          </label>
        </div>
      </section>

      {/* 🌍 Language Settings */}
      <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow transition-colors">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Language</h2>
        <select
          value={language}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent outline-none"
        >
          <option value="en">English</option>
          <option value="ar">العربية</option>
          <option value="de">Deutsch</option>
        </select>
      </section>

      {/* 🖼️ Profile Picture */}
      <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow transition-colors text-center">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
          Profile Picture
        </h2>

        <div className="flex flex-col items-center gap-4">
          <img
            src={profileImage || "/image5.avif"}
            alt="Profile"
            className="w-32 h-32 rounded-full border-4 border-accent object-cover"
          />
          <label className="cursor-pointer bg-primary text-white px-4 py-2 rounded-lg hover:bg-accent transition">
            Upload New
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
        </div>
      </section>

      {/* 🔒 Change Password */}
      <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow transition-colors">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
          Change Password
        </h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-accent transition disabled:opacity-50"
          >
            {isLoading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
