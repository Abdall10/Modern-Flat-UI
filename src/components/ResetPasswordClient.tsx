"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

export default function ResetPasswordClient({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState<boolean | null>(null);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const res = await fetch(`/api/auth/reset-password?token=${token}`);
        setValidToken(res.ok);
        if (!res.ok) toast.error("Invalid or expired link!");
      } catch {
        toast.error("Failed to verify link.");
        setValidToken(false);
      }
    };
    checkToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirm) {
      toast.error("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

     } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  if (validToken === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
        <p className="text-lg text-gray-600 animate-pulse">
          Checking your reset link...
        </p>
      </div>
    );
  }

  if (validToken === false) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-red-100 text-center">
        <h2 className="text-3xl font-bold text-red-600 mb-4">
          Invalid or Expired Link ⚠️
        </h2>
        <p className="text-gray-600 mb-6">
          This password reset link is invalid or has expired.
          <br />
          Please request a new one.
        </p>
        <Link
          href="/forgot-password"
          className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-accent transition"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-96 space-y-6 border border-gray-100"
      >
        <h2 className="text-3xl font-bold text-center text-primary">
          Reset Password 🔑
        </h2>
        <p className="text-center text-gray-500 text-sm">
          Enter your new password below.
        </p>

        <div>
          <label className="block text-sm text-gray-600 mb-1">
            New Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Confirm Password
          </label>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-accent focus:outline-none transition"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white rounded-lg py-2 hover:bg-accent transition disabled:opacity-50"
        >
          {loading ? "Updating..." : "Reset Password"}
        </button>

        <p className="text-center text-sm text-gray-600">
          Back to{" "}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
