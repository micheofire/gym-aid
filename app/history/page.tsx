import { getAllSessions } from "@/lib/actions/sessions";
import { getWorkoutPlan } from "@/lib/actions/plan";
import { HistoryClient } from "@/components/history/HistoryClient";

export default async function HistoryPage() {
  const [sessions, workoutDays] = await Promise.all([
    getAllSessions(),
    getWorkoutPlan(),
  ]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">History</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          {sessions.length} total session{sessions.length !== 1 ? "s" : ""}
        </p>
      </div>
      <HistoryClient sessions={sessions} workoutDays={workoutDays} />
    </div>
  );
}
