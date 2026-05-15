import { getAllSessions } from "@/lib/actions/sessions";
import { getWorkoutPlan } from "@/lib/actions/plan";
import { getPersonalBest, formatDate } from "@/lib/utils";
import { Trophy } from "lucide-react";

export default async function PBsPage() {
  const [sessions, workoutDays] = await Promise.all([
    getAllSessions(),
    getWorkoutPlan(),
  ]);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split("T")[0];

  const allEmpty = workoutDays.every((d) => !d.exercises?.length);

  if (sessions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Personal Bests</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Your all-time records</p>
        </div>
        <div className="text-center py-16 text-zinc-600">
          <Trophy className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-base font-medium">No records yet</p>
          <p className="text-sm mt-1">Log some sessions to start tracking PBs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Personal Bests</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Your all-time records</p>
      </div>

      {allEmpty && (
        <p className="text-sm text-zinc-500 text-center py-4">
          No exercises found in your plan.
        </p>
      )}

      {workoutDays.map((day) => {
        const exercises = day.exercises ?? [];
        if (exercises.length === 0) return null;

        const pbs = exercises
          .map((e) => {
            const pb = getPersonalBest(sessions, e.name);
            if (!pb) return null;
            const isNew = pb.date >= sevenDaysAgoStr;
            return { name: e.name, ...pb, isNew };
          })
          .filter(Boolean) as {
          name: string;
          weight: number;
          reps: number;
          date: string;
          isNew: boolean;
        }[];

        return (
          <div key={day.id}>
            <div className="flex items-center gap-2 mb-3">
              <span
                className="text-xs font-semibold px-1.5 py-0.5 rounded"
                style={{ color: day.color, backgroundColor: `${day.color}20` }}
              >
                {day.label}
              </span>
              <h2 className="text-sm font-semibold text-white">{day.day}</h2>
              <span className="text-xs text-zinc-500">{day.focus}</span>
            </div>

            <div className="space-y-2">
              {exercises.map((exercise) => {
                const pb = pbs.find((p) => p.name === exercise.name);

                if (!pb) {
                  return (
                    <div
                      key={exercise.id}
                      className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 flex items-center justify-between"
                    >
                      <span className="text-sm text-zinc-400">{exercise.name}</span>
                      <span className="text-xs text-zinc-600">No data</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={exercise.id}
                    className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 flex items-center justify-between"
                    style={{ borderLeftColor: day.color, borderLeftWidth: 3 }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white truncate">
                          {pb.name}
                        </span>
                        {pb.isNew && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded-full shrink-0">
                            <Trophy className="w-2.5 h-2.5" />
                            New PB
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {formatDate(pb.date)}
                      </p>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <p className="text-base font-bold text-white">
                        {pb.weight}
                        <span className="text-xs font-normal text-zinc-500 ml-0.5">kg</span>
                      </p>
                      <p className="text-xs text-zinc-500">× {pb.reps} reps</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
