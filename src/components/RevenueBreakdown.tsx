"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface RevenueBreakdownProps {
  users: { id?: number; role: string }[];
}

export default function RevenueBreakdown({ users }: RevenueBreakdownProps) {
  // 🔹 توليد بيانات الإيرادات بناءً على دور المستخدم
  const data = [
    {
      name: "Sales",
      value: users.filter((u) => u.role === "Seller" || u.role === "Admin").length * 1200,
    },
    {
      name: "Subscriptions",
      value: users.filter((u) => u.role === "User").length * 800,
    },
    {
      name: "Services",
      value: users.length * 400,
    },
  ];

  const COLORS = ["#4F46E5", "#22C55E", "#F59E0B"]; // ألوان احترافية

  return (
    <div className="bg-white p-6 shadow-md hover:shadow-lg rounded-xl transition">
      <h3 className="text-xl font-semibold mb-4 text-primary">Revenue Breakdown</h3>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              dataKey="value"
              label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
