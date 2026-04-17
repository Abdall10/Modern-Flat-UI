"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 🚀 لما تعمل API، غيّر الرابط ده إلى "/api/auth/forgot-password"
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to send reset link");

      toast.success("Password reset link sent! Check your inbox.");
      setSent(true);
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
      else toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-96 space-y-6 border border-gray-100"
      >
        <h2 className="text-3xl font-bold text-center text-primary">
          Forgot Password 🔐
        </h2>
        <p className="text-center text-gray-500 text-sm">
          Enter your email and we’ll send you a reset link.
        </p>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || sent}
          className="w-full bg-primary text-white rounded-lg py-2 hover:bg-accent transition disabled:opacity-50"
        >
          {loading
            ? "Sending..."
            : sent
            ? "Link Sent!"
            : "Send Reset Link"}
        </button>

        <p className="text-center text-sm text-gray-600">
          Remember your password?{" "}
          <Link href="/" className="text-primary hover:underline font-medium">
            Back to Login
          </Link>
        </p>
      </form>
    </div>
  );
}
