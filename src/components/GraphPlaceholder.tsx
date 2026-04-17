"use client";

import { useState } from "react";

interface GraphPlaceholderProps {
  monthlyData: number[]; // Last 6 months
  labels?: string[];     // ["Jan", "Feb", ...]
}

export default function GraphPlaceholder({
  monthlyData,
  labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
}: GraphPlaceholderProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = Math.max(...monthlyData, 100);

  return (
    <div className="bg-white w-full h-64 shadow-md rounded-xl p-6 relative overflow-hidden">
      {/* العنوان */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-primary">Performance Graph</h4>
        <span className="text-sm text-gray-400">Last 6 Months</span>
      </div>

      {/* SVG Graph */}
      <svg viewBox="0 0 300 120" className="w-full h-32">
        <polyline
          fill="none"
          stroke="#4F46E5"
          strokeWidth="3"
          points={monthlyData
            .map((val, i) => `${(i * 50) / (monthlyData.length - 1)} ${120 - (val / maxValue) * 100}`)
            .join(" ")}
        />
      </svg>

      {/* Points */}
      <div className="absolute bottom-10 left-6 right-6 flex justify-between">
        {monthlyData.map((val, i) => (
          <div
            key={i}
            className="relative"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {hoveredIndex === i && (
              <div className="absolute -top-6 bg-primary text-white text-xs px-2 py-1 rounded shadow">
                {val}$
              </div>
            )}
            <div className="w-3 h-3 bg-primary rounded-full shadow"></div>
          </div>
        ))}
      </div>

      {/* Months */}
      <div className="absolute bottom-2 left-6 right-6 flex justify-between text-xs text-gray-400">
        {labels.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  );
}
