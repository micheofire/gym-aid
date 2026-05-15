"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatDate, calculateVolume } from "@/lib/utils";
import type { Session, WorkoutDay } from "@/types";

interface VolumeChartProps {
  sessions: Session[];
  workoutDays: WorkoutDay[];
}

export function VolumeChart({ sessions, workoutDays }: VolumeChartProps) {
  const colorMap = new Map(workoutDays.map((d) => [d.day, d.color]));

  const data = sessions
    .slice(0, 12)
    .reverse()
    .map((s) => ({
      date: formatDate(s.date),
      volume: Math.round(calculateVolume(s.exercises)),
      day: s.day,
      color: colorMap.get(s.day) ?? "#71717a",
    }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-zinc-600 text-sm">
        No sessions yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#71717a", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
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
          formatter={(value: number) => [`${value}kg`, "Volume"]}
        />
        <Line
          type="monotone"
          dataKey="volume"
          stroke="#e85d04"
          strokeWidth={2}
          dot={{ fill: "#e85d04", r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
