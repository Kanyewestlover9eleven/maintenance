"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

type AgeDatum = { label: string; count: number };

// Updated colors for 4 categories
const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#9CA3AF"]; // Youth, Adult, Senior, Unknown

export function AgeChart({ data }: { data: AgeDatum[] }) {
  // Ensure data matches expected categories (optional safety)
  const expectedLabels = ["Youth (15–30)", "Adult (31–59)", "Senior (60+)", "Unknown"];
  const chartData = data.length > 0 
    ? data 
    : [{ label: "No Data", count: 1 }];

  return (
    <div className="bg-[#003554] rounded-2xl shadow-sm p-6">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="count"
            nameKey="label"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ name, percent }) =>
              `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`
            }
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `${value} members`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}