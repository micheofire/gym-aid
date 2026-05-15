import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { WorkoutDay, Session } from "@/types";

interface WeeklyScheduleProps {
  workoutDays: WorkoutDay[];
  recentSessions: Session[];
}

export function WeeklySchedule({ workoutDays, recentSessions }: WeeklyScheduleProps) {
  const lastSessionByDay = new Map<string, string>();
  for (const session of recentSessions) {
    if (!lastSessionByDay.has(session.day)) {
      lastSessionByDay.set(session.day, session.date);
    }
  }

  return (
    <div>
      <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-3">
        Weekly Schedule
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {workoutDays.map((day) => {
          const lastDate = lastSessionByDay.get(day.day);
          return (
            <div
              key={day.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4"
              style={{ borderLeftColor: day.color, borderLeftWidth: 3 }}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span
                    className="text-xs font-semibold px-1.5 py-0.5 rounded"
                    style={{ color: day.color, backgroundColor: `${day.color}20` }}
                  >
                    {day.label}
                  </span>
                  <span className="text-sm font-medium text-white">{day.day}</span>
                </div>
                <p className="text-xs text-zinc-500 truncate">{day.focus}</p>
                {lastDate && (
                  <p className="text-xs text-zinc-600 mt-1">
                    Last: {formatDate(lastDate)}
                  </p>
                )}
              </div>
              <Link
                href={`/log/${encodeURIComponent(day.day)}`}
                className="shrink-0 flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors text-white"
                style={{ backgroundColor: `${day.color}25` }}
              >
                Log
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
