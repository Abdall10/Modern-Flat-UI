"use client";

import { useState } from "react";

interface ChartPlaceholderProps {
  salesData: number[]; // Last 7 days data
  labels: string[];    // Days ["Mon", "Tue", ...]
}

export default function ChartPlaceholder({ salesData, labels }: ChartPlaceholderProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div className="bg-white w-full h-64 shadow-md rounded-xl p-6 flex flex-col justify-between relative">
      {/* العنوان */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-primary">Chart Overview</h4>
        <span className="text-sm text-gray-400">Last 7 Days</span>
      </div>

      {/* الأعمدة */}
      <div className="flex items-end justify-between flex-1 relative gap-3">
        {salesData.map((value, index) => (
          <div
            key={index}
            className="relative flex flex-col items-center cursor-pointer"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {/* Tooltip */}
            {hoveredIndex === index && (
              <div className="absolute -top-8 bg-primary text-white text-xs px-2 py-1 rounded shadow">
                {value}$
              </div>
            )}

            {/* Value */}
            <span className="text-xs font-semibold text-gray-700 mb-1">{value}</span>

            {/* Bar */}
            <div
              className="w-6 rounded-t-lg transition-all duration-300"
              style={{
                height: `${value}%`,
                background: `linear-gradient(180deg, hsl(${value * 1.5}, 70%, 50%), hsl(${value * 1.5}, 60%, 60%))`,
              }}
            ></div>
          </div>
        ))}
      </div>

      {/* المحور السفلي */}
      <div className="flex justify-between text-xs text-gray-400 mt-4">
        {labels.map((day, index) => (
          <span key={index}>{day}</span>
        ))}
      </div>
    </div>
  );
}
