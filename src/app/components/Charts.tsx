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
  Cell,
} from "recharts";

const INCOME = "#10b981";  // emerald-500
const EXPENSE = "#ef4444"; // red-500
const COLORS = ["#f59e0b","#3b82f6","#14b8a6","#a855f7","#f43f5e","#22c55e","#eab308","#6366f1","#06b6d4","#84cc16"];

const money = (n: number) =>
  (n ?? 0).toLocaleString(undefined, { style: "currency", currency: "USD" });

export function MonthlyBar({
  data,
}: { data: { month: string; income: number; expense: number }[] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="month" />
          <YAxis tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)} />
          <Tooltip formatter={(v: any) => money(Number(v))} />
          <Legend />
          <Bar dataKey="income" stackId="a" fill={INCOME} />
          <Bar dataKey="expense" stackId="a" fill={EXPENSE} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryPie({
  data,
}: { data: { name: string; value: number }[] }) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip formatter={(v: any) => money(Number(v))} />
          <Legend />
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={120} label>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
