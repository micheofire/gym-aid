import { Flame } from "lucide-react";

interface StreakCounterProps {
  streak: number;
}

export function StreakCounter({ streak }: StreakCounterProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
          streak > 0 ? "bg-orange-500/20" : "bg-zinc-800"
        }`}
      >
        <Flame
          className={`w-6 h-6 ${streak > 0 ? "text-orange-400" : "text-zinc-600"}`}
        />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">
          {streak}
          <span className="text-base font-medium text-zinc-400 ml-1">
            {streak === 1 ? "week" : "weeks"}
          </span>
        </p>
        <p className="text-xs text-zinc-500">
          {streak > 0
            ? "streak — all sessions completed"
            : "No streak yet — complete all sessions in a week to start"}
        </p>
      </div>
    </div>
  );
}
