import { getAllSessions } from "@/lib/actions/sessions";
import { getWorkoutPlan } from "@/lib/actions/plan";
import { getBodyWeightEntries } from "@/lib/actions/bodyWeight";
import { VolumeChart } from "@/components/stats/VolumeChart";
import { BodyWeightChart } from "@/components/stats/BodyWeightChart";
import { SessionsBarChart } from "@/components/stats/SessionsBarChart";
import { MonthlyGrid } from "@/components/stats/MonthlyGrid";

export default async function StatsPage() {
  const [sessions, workoutDays, weightEntries] = await Promise.all([
    getAllSessions(),
    getWorkoutPlan(),
    getBodyWeightEntries(30),
  ]);

  const bestDay = workoutDays.reduce<{ day: string; count: number } | null>(
    (best, d) => {
      const count = sessions.filter((s) => s.day === d.day).length;
      return !best || count > best.count ? { day: `${d.day} (${d.label})`, count } : best;
    },
    null
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Statistics</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Progress over time</p>
      </div>

      {bestDay && sessions.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-1">
            Best Performing Day
          </p>
          <p className="text-lg font-bold text-white">{bestDay.day}</p>
          <p className="text-sm text-zinc-400">{bestDay.count} sessions logged</p>
        </div>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-white mb-4">
          Volume Per Session
          <span className="text-xs font-normal text-zinc-500 ml-1.5">(last 12)</span>
        </h2>
        <VolumeChart sessions={sessions} workoutDays={workoutDays} />
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-white mb-4">
          Sessions Per Day
        </h2>
        <SessionsBarChart sessions={sessions} workoutDays={workoutDays} />
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-white mb-4">
          Body Weight
          <span className="text-xs font-normal text-zinc-500 ml-1.5">(last 30 entries)</span>
        </h2>
        <BodyWeightChart entries={weightEntries} />
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-white mb-4">Monthly Activity</h2>
        <MonthlyGrid sessions={sessions} workoutDays={workoutDays} />
      </div>
    </div>
  );
}
