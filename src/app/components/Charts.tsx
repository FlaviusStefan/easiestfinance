// src/components/Charts.tsx
"use client";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
} from "recharts";

export function MonthlyBar({
  data,
}: {
  data: { month: string; income: number; expense: number }[];
}) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="income" stackId="a" />
          <Bar dataKey="expense" stackId="a" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryPie({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={120} label />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
