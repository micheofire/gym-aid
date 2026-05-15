import { getWorkoutPlan } from "@/lib/actions/plan";
import { getAllSessions } from "@/lib/actions/sessions";
import { PlanClient } from "@/components/plan/PlanClient";

export default async function PlanPage() {
  const [workoutDays, sessions] = await Promise.all([
    getWorkoutPlan(),
    getAllSessions(),
  ]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Workout Plan</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          Customize your training days and exercises
        </p>
      </div>
      <PlanClient initialDays={workoutDays} sessions={sessions} />
    </div>
  );
}
