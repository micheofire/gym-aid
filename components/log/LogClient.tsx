"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveSession } from "@/lib/actions/sessions";
import { ExerciseLogger } from "./ExerciseLogger";
import { getTodayDate, getPersonalBest, calculateVolume } from "@/lib/utils";
import { Save, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import type { WorkoutDay, WorkoutExercise, Session, Exercise, ExerciseSet } from "@/types";

interface LogClientProps {
  workoutDay: WorkoutDay;
  exercises: WorkoutExercise[];
  pastSessions: Session[];
}

export function LogClient({ workoutDay, exercises, pastSessions }: LogClientProps) {
  const router = useRouter();
  const [date, setDate] = useState(getTodayDate());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const [loggedExercises, setLoggedExercises] = useState<Exercise[]>(() =>
    exercises.map((e) => ({ name: e.name, sets: [] }))
  );

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  const updateSets = useCallback((exerciseName: string, sets: ExerciseSet[]) => {
    setDirty(true);
    setLoggedExercises((prev) =>
      prev.map((e) => e.name === exerciseName ? { ...e, sets } : e)
    );
  }, []);

  async function handleSave() {
    const filledExercises = loggedExercises.filter((e) => e.sets.length > 0);
    if (filledExercises.length === 0) {
      toast.error("Add at least one set before saving");
      return;
    }

    setSaving(true);
    try {
      // Check for new PBs
      const newPBs: string[] = [];
      for (const exercise of filledExercises) {
        const currentBest = getPersonalBest(pastSessions, exercise.name);
        const sessionBest = exercise.sets.reduce(
          (best, set) => (set.weight > best ? set.weight : best),
          0
        );
        if (!currentBest || sessionBest > currentBest.weight) {
          newPBs.push(exercise.name);
        }
      }

      await saveSession(date, workoutDay.day, filledExercises, note);
      setDirty(false);

      const volume = calculateVolume(filledExercises);
      toast.success(`Session saved! ${volume.toFixed(0)}kg total volume`);

      if (newPBs.length > 0) {
        setTimeout(() => {
          toast.success(`New PB${newPBs.length > 1 ? "s" : ""}! ${newPBs.join(", ")}`, {
            icon: "🏆",
            duration: 4000,
          });
        }, 800);
      }

      router.push("/history");
    } catch {
      toast.error("Failed to save session");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-semibold px-1.5 py-0.5 rounded"
              style={{
                color: workoutDay.color,
                backgroundColor: `${workoutDay.color}20`,
              }}
            >
              {workoutDay.label}
            </span>
            <h1 className="text-xl font-bold text-white">{workoutDay.day}</h1>
          </div>
          <p className="text-sm text-zinc-500">{workoutDay.focus}</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      <div className="space-y-4">
        {loggedExercises.map((exercise) => {
          const pb = getPersonalBest(pastSessions, exercise.name);
          return (
            <ExerciseLogger
              key={exercise.name}
              name={exercise.name}
              personalBest={pb}
              sets={exercise.sets}
              onSetsChange={(sets) => updateSets(exercise.name, sets)}
              accentColor={workoutDay.color}
            />
          );
        })}
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Session notes
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="How did the session feel? Any notes…"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3 rounded-xl font-semibold text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        style={{ backgroundColor: workoutDay.color }}
      >
        {saving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Save className="w-4 h-4" />
        )}
        {saving ? "Saving…" : "Save session"}
      </button>
    </div>
  );
}
