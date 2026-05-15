import { notFound } from "next/navigation";
import { getWorkoutPlan } from "@/lib/actions/plan";
import { getAllSessions } from "@/lib/actions/sessions";
import { LogClient } from "@/components/log/LogClient";

interface LogPageProps {
  params: Promise<{ day: string }>;
}

export default async function LogPage({ params }: LogPageProps) {
  const { day: dayParam } = await params;
  const day = decodeURIComponent(dayParam);

  const [workoutDays, sessions] = await Promise.all([
    getWorkoutPlan(),
    getAllSessions(),
  ]);

  const workoutDay = workoutDays.find(
    (d) => d.day.toLowerCase() === day.toLowerCase()
  );

  if (!workoutDay) {
    notFound();
  }

  return (
    <LogClient
      workoutDay={workoutDay}
      exercises={workoutDay.exercises || []}
      pastSessions={sessions}
    />
  );
}
