"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Logged out successfully!");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1000);
      } else {
        toast.error("Failed to logout");
      }
    } catch {
      toast.error("Network error during logout");
    }
  };

  // ✅ روابط مصححة داخل لوحة التحكم
  const navLinks = [
    { name: "Dashboard", href: "/dashboard", icon: "🏠" },
    { name: "Users", href: "/dashboard/users", icon: "👥" },
    { name: "Settings", href: "/dashboard/settings", icon: "⚙️" },
  ];

  return (
    <>
      {/* زر الفتح في الموبايل */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-primary text-white p-2 rounded-md shadow-md"
        onClick={() => setIsOpen(!isOpen)}
      >
        ☰
      </button>

      <aside
        className={`
          fixed top-0 left-0 h-screen w-64 bg-gray-800 text-white p-6
          shadow-lg transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
        `}
      >
        {/* الملف الشخصي */}
        <div className="flex items-center gap-3 mb-10">
          <img
            src="/image5.avif"
            alt="User Avatar"
            className="w-10 h-10 rounded-full border border-gray-600"
          />
          <div>
            <p className="font-semibold">Abdallah</p>
            <p className="text-gray-400 text-sm">Admin</p>
          </div>
        </div>

        {/* العنوان */}
        <h2 className="text-2xl font-bold mb-10 text-accent">
          Admin Dashboard
        </h2>

        {/* الروابط */}
        <ul className="space-y-6 text-lg">
          {navLinks.map((link) => (
            <li key={link.name}>
              <Link
                href={link.href}
                className={`
                  flex items-center gap-2 p-2 rounded-md
                  hover:bg-accent hover:text-white transition-colors
                  ${
                    pathname === link.href
                      ? "bg-accent text-white font-bold"
                      : ""
                  }
                `}
              >
                <span>{link.icon}</span>
                {link.name}
              </Link>
            </li>
          ))}

          {/* 🔴 زر تسجيل الخروج */}
          <li>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 p-2 rounded-md w-full text-left text-red-400 hover:bg-red-500 hover:text-white transition-colors"
            >
              🚪 Logout
            </button>
          </li>
        </ul>
      </aside>
    </>
  );
}
