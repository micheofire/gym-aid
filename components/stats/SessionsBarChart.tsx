"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Session, WorkoutDay } from "@/types";

interface SessionsBarChartProps {
  sessions: Session[];
  workoutDays: WorkoutDay[];
}

export function SessionsBarChart({ sessions, workoutDays }: SessionsBarChartProps) {
  const countByDay = new Map<string, number>();
  for (const s of sessions) {
    countByDay.set(s.day, (countByDay.get(s.day) ?? 0) + 1);
  }

  const data = workoutDays.map((d) => ({
    name: d.day.slice(0, 3),
    sessions: countByDay.get(d.day) ?? 0,
    color: d.color,
    label: d.label,
  }));

  if (sessions.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-zinc-600 text-sm">
        No sessions yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: "#71717a", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: "#71717a", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#18181b",
            border: "1px solid #3f3f46",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelStyle={{ color: "#f4f4f5" }}
          formatter={(value: number, _: string, entry: { payload?: { label?: string } }) => [
            `${value} session${value !== 1 ? "s" : ""}`,
            entry.payload?.label ?? "",
          ]}
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
        />
        <Bar dataKey="sessions" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
