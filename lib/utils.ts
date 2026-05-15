import { type ClassValue, clsx } from "clsx";
import type { Session, Exercise, WorkoutDay } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function calculateVolume(exercises: Exercise[]): number {
  return exercises.reduce((total, exercise) => {
    return (
      total +
      exercise.sets.reduce((setTotal, set) => {
        return setTotal + set.weight * set.reps;
      }, 0)
    );
  }, 0);
}

export function formatVolume(volume: number): string {
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}t`;
  }
  return `${volume.toFixed(0)}kg`;
}

export function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getWeekEnd(date: Date): Date {
  const start = getWeekStart(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function calculateStreak(sessions: Session[], workoutDays: WorkoutDay[]): number {
  if (!sessions.length || !workoutDays.length) return 0;

  const dayNames = workoutDays.map((d) => d.day);

  const sessionsByWeek = new Map<string, Set<string>>();

  for (const session of sessions) {
    const [year, month, day] = session.date.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const weekStart = getWeekStart(date);
    const weekKey = weekStart.toISOString().split("T")[0];

    if (!sessionsByWeek.has(weekKey)) {
      sessionsByWeek.set(weekKey, new Set());
    }
    sessionsByWeek.get(weekKey)!.add(session.day);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let checkDate = getWeekStart(today);

  while (true) {
    const weekKey = checkDate.toISOString().split("T")[0];
    const weekDays = sessionsByWeek.get(weekKey);

    if (!weekDays) break;

    const allComplete = dayNames.every((d) => weekDays.has(d));
    if (!allComplete) {
      if (checkDate.getTime() === getWeekStart(today).getTime()) {
        // Current week in progress is fine, just move back
        checkDate.setDate(checkDate.getDate() - 7);
        continue;
      }
      break;
    }

    streak++;
    checkDate.setDate(checkDate.getDate() - 7);
  }

  return streak;
}

export function getPersonalBest(
  sessions: Session[],
  exerciseName: string
): { weight: number; reps: number; date: string } | null {
  let best: { weight: number; reps: number; date: string } | null = null;

  for (const session of sessions) {
    for (const exercise of session.exercises) {
      if (exercise.name.toLowerCase() === exerciseName.toLowerCase()) {
        for (const set of exercise.sets) {
          if (!best || set.weight > best.weight) {
            best = { weight: set.weight, reps: set.reps, date: session.date };
          }
        }
      }
    }
  }

  return best;
}
