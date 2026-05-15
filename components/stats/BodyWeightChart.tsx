"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { BodyWeightEntry } from "@/types";

interface BodyWeightChartProps {
  entries: BodyWeightEntry[];
}

export function BodyWeightChart({ entries }: BodyWeightChartProps) {
  const data = entries
    .slice(0, 30)
    .reverse()
    .map((e) => {
      const [, month, day] = e.date.split("-");
      return {
        date: `${day}/${month}`,
        weight: e.weight,
      };
    });

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-zinc-600 text-sm">
        No weight entries yet
      </div>
    );
  }

  const min = Math.min(...data.map((d) => d.weight)) - 2;
  const max = Math.max(...data.map((d) => d.weight)) + 2;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <defs>
          <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#7b2ff7" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#7b2ff7" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#71717a", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[min, max]}
          tick={{ fill: "#71717a", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}kg`}
        />
        <Tooltip
          contentStyle={{
            background: "#18181b",
            border: "1px solid #3f3f46",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelStyle={{ color: "#f4f4f5" }}
          formatter={(value: number) => [`${value}kg`, "Weight"]}
        />
        <Area
          type="monotone"
          dataKey="weight"
          stroke="#7b2ff7"
          strokeWidth={2}
          fill="url(#weightGrad)"
          dot={{ fill: "#7b2ff7", r: 3 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
