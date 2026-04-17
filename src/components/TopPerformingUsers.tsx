"use client";

import { useMemo } from "react";

interface TopPerformingUsersProps {
  users: { id?: number; name: string; email: string; sales?: number }[];
}

export default function TopPerformingUsers({ users }: TopPerformingUsersProps) {
  // ✅ استخدم useMemo بدل useEffect + setState
  const topUsers = useMemo(() => {
    if (users.length === 0) return [];

    // نولد بيانات المبيعات مرة واحدة استنادًا إلى users
    const generated = users.map((u, i) => ({
      ...u,
      sales: u.sales ?? ((u.id ?? i) * 137) % 1000, // رقم ثابت بدل random لضمان استقرار القيم
    }));

    return generated.sort((a, b) => b.sales - a.sales).slice(0, 5);
  }, [users]);

  return (
    <div className="bg-white p-6 shadow-md hover:shadow-lg rounded-xl transition">
      <h3 className="text-xl font-semibold mb-4 text-primary">
        Top Performing Users
      </h3>

      {topUsers.length === 0 ? (
        <p className="text-gray-500 text-sm">No performance data yet.</p>
      ) : (
        <ul className="space-y-4">
          {topUsers.map((user) => (
            <li
              key={user.id || user.name}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-gray-700">{user.name}</span>
              </div>
              <span className="font-semibold text-primary">${user.sales}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
