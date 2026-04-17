"use client";

import React from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  return (
    <nav className="w-full h-16 bg-white shadow flex items-center px-6 justify-between sticky top-0 z-50">
      {/* 🔹 Logo / Title */}
      <h1
        className="text-xl font-semibold text-primary cursor-pointer hover:text-accent transition"
        onClick={() => router.push("/dashboard")}
      >
        Dashboard
      </h1>
    </nav>
  );
}
