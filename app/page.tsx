import { getWorkoutPlan } from "@/lib/actions/plan";
import { getAllSessions, getThisWeekSessions } from "@/lib/actions/sessions";
import { getLatestBodyWeight } from "@/lib/actions/bodyWeight";
import { calculateVolume, calculateStreak } from "@/lib/utils";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { WeeklySchedule } from "@/components/dashboard/WeeklySchedule";
import { BodyWeightLogger } from "@/components/dashboard/BodyWeightLogger";
import { StreakCounter } from "@/components/dashboard/StreakCounter";

export default async function DashboardPage() {
  const [workoutDays, allSessions, thisWeekSessions, latestWeight] =
    await Promise.all([
      getWorkoutPlan(),
      getAllSessions(),
      getThisWeekSessions(),
      getLatestBodyWeight(),
    ]);

  const totalVolume = allSessions.reduce(
    (sum, s) => sum + calculateVolume(s.exercises),
    0
  );

  const streak = calculateStreak(allSessions, workoutDays);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          {new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>

      <SummaryCards
        sessionsThisWeek={thisWeekSessions.length}
        totalSessions={allSessions.length}
        totalVolume={totalVolume}
        bodyWeight={latestWeight?.weight ?? null}
        totalWorkoutDays={workoutDays.length}
      />

      <StreakCounter streak={streak} />

      <WeeklySchedule workoutDays={workoutDays} recentSessions={allSessions} />

      <BodyWeightLogger currentWeight={latestWeight?.weight ?? null} />
    </div>
  );
}
