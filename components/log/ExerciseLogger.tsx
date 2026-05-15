"use client";

import { useState } from "react";
import { Plus, X, Trophy } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { ExerciseSet } from "@/types";

interface ExerciseLoggerProps {
  name: string;
  personalBest: { weight: number; reps: number; date: string } | null;
  sets: ExerciseSet[];
  onSetsChange: (sets: ExerciseSet[]) => void;
  accentColor: string;
}

export function ExerciseLogger({
  name,
  personalBest,
  sets,
  onSetsChange,
  accentColor,
}: ExerciseLoggerProps) {
  function addSet() {
    const lastSet = sets[sets.length - 1];
    onSetsChange([
      ...sets,
      { weight: lastSet?.weight ?? 0, reps: lastSet?.reps ?? 8 },
    ]);
  }

  function removeSet(index: number) {
    onSetsChange(sets.filter((_, i) => i !== index));
  }

  function updateSet(index: number, field: keyof ExerciseSet, value: string) {
    const updated = sets.map((set, i) =>
      i === index ? { ...set, [field]: parseFloat(value) || 0 } : set
    );
    onSetsChange(updated);
  }

  const sessionBest = sets.reduce(
    (best, set) => (set.weight > best ? set.weight : best),
    0
  );
  const isNewPB = personalBest ? sessionBest > personalBest.weight : sessionBest > 0;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
      <div
        className="px-4 py-3 border-b border-zinc-800"
        style={{ borderLeftColor: accentColor, borderLeftWidth: 3 }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-medium text-white text-sm">{name}</h3>
            {personalBest ? (
              <p className="text-xs text-zinc-500 mt-0.5">
                PB: {personalBest.weight}kg × {personalBest.reps} reps —{" "}
                {formatDate(personalBest.date)}
              </p>
            ) : (
              <p className="text-xs text-zinc-600 mt-0.5">No PB yet</p>
            )}
          </div>
          {isNewPB && sets.length > 0 && (
            <span className="flex items-center gap-1 text-xs font-semibold text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full shrink-0">
              <Trophy className="w-3 h-3" />
              New PB!
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-2">
        {sets.length > 0 && (
          <div className="grid grid-cols-[1.5rem_1fr_1fr_1.5rem] gap-2 px-1 mb-1">
            <span />
            <span className="text-xs text-zinc-500 text-center">Weight (kg)</span>
            <span className="text-xs text-zinc-500 text-center">Reps</span>
            <span />
          </div>
        )}

        {sets.map((set, i) => (
          <div
            key={i}
            className="grid grid-cols-[1.5rem_1fr_1fr_1.5rem] gap-2 items-center"
          >
            <span className="text-xs text-zinc-600 text-right">{i + 1}</span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={set.weight || ""}
              onChange={(e) => updateSet(i, "weight", e.target.value)}
              placeholder="0"
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:ring-1 focus:border-transparent"
              style={{ "--tw-ring-color": accentColor } as React.CSSProperties}
            />
            <input
              type="number"
              min="0"
              value={set.reps || ""}
              onChange={(e) => updateSet(i, "reps", e.target.value)}
              placeholder="0"
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-white text-sm text-center focus:outline-none focus:ring-1 focus:border-transparent"
              style={{ "--tw-ring-color": accentColor } as React.CSSProperties}
            />
            <button
              onClick={() => removeSet(i)}
              className="text-zinc-600 hover:text-red-400 transition-colors flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        <button
          onClick={addSet}
          className="w-full mt-2 py-2 rounded-lg border border-dashed border-zinc-700 hover:border-zinc-500 text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors flex items-center justify-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add set
        </button>
      </div>
    </div>
  );
}
