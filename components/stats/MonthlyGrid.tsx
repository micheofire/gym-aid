"use client";

import type { Session, WorkoutDay } from "@/types";

interface MonthlyGridProps {
  sessions: Session[];
  workoutDays: WorkoutDay[];
}

export function MonthlyGrid({ sessions, workoutDays }: MonthlyGridProps) {
  const colorMap = new Map(workoutDays.map((d) => [d.day, d.color]));

  const now = new Date();
  const months: { label: string; days: (Session | null)[] }[] = [];

  for (let m = 2; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const label = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const year = d.getFullYear();
    const month = d.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const sessionMap = new Map<string, Session>();
    for (const s of sessions) {
      const [sy, sm, sd] = s.date.split("-").map(Number);
      if (sy === year && sm - 1 === month) {
        sessionMap.set(String(sd), s);
      }
    }

    const days: (Session | null)[] = Array.from({ length: daysInMonth }, (_, i) => {
      return sessionMap.get(String(i + 1)) ?? null;
    });

    months.push({ label, days });
  }

  return (
    <div className="space-y-4">
      {months.map(({ label, days }) => (
        <div key={label}>
          <p className="text-xs font-medium text-zinc-500 mb-2">{label}</p>
          <div className="flex flex-wrap gap-1">
            {days.map((session, i) => (
              <div
                key={i}
                title={session ? `${session.day} — ${session.date}` : `Day ${i + 1}`}
                className="w-6 h-6 rounded-sm flex items-center justify-center"
                style={{
                  backgroundColor: session
                    ? colorMap.get(session.day) ?? "#71717a"
                    : "#27272a",
                }}
              >
                <span className="text-[8px] font-medium text-white/70">
                  {i + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
