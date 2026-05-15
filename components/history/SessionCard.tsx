"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { formatDate, calculateVolume } from "@/lib/utils";
import type { Session } from "@/types";

interface SessionCardProps {
  session: Session;
  color: string;
  label: string;
  onDelete: () => void;
}

export function SessionCard({ session, color, label, onDelete }: SessionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const volume = calculateVolume(session.exercises);
  const totalSets = session.exercises.reduce((s, e) => s + e.sets.length, 0);

  return (
    <div
      className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-xs font-semibold px-1.5 py-0.5 rounded shrink-0"
                style={{ color, backgroundColor: `${color}20` }}
              >
                {label}
              </span>
              <span className="text-sm font-medium text-white truncate">
                {session.day}
              </span>
            </div>
            <p className="text-xs text-zinc-500">{formatDate(session.date)}</p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">
                {volume.toFixed(0)}
                <span className="text-xs font-normal text-zinc-500 ml-0.5">kg</span>
              </p>
              <p className="text-xs text-zinc-500">
                {session.exercises.length} exercises · {totalSets} sets
              </p>
            </div>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-zinc-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-zinc-500" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-2 sm:hidden">
          <p className="text-xs text-zinc-500">
            {session.exercises.length} exercises · {totalSets} sets
          </p>
          <p className="text-xs font-semibold text-white">
            {volume.toFixed(0)}kg
          </p>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-zinc-800 p-4 space-y-4 animate-fade-in">
          {session.exercises.map((exercise) => (
            <div key={exercise.name}>
              <h4 className="text-sm font-medium text-white mb-2">
                {exercise.name}
              </h4>
              <div className="space-y-1">
                {exercise.sets.map((set, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 text-xs text-zinc-400"
                  >
                    <span className="text-zinc-600 w-4 text-right">{i + 1}</span>
                    <span className="font-medium text-zinc-200">{set.weight}kg</span>
                    <span className="text-zinc-500">×</span>
                    <span className="font-medium text-zinc-200">{set.reps} reps</span>
                    <span className="text-zinc-600 ml-auto">
                      {(set.weight * set.reps).toFixed(0)}kg vol
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {session.note && (
            <div className="bg-zinc-800/50 rounded-lg p-3">
              <p className="text-xs text-zinc-400 italic">"{session.note}"</p>
            </div>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex items-center gap-2 text-xs font-medium text-red-400 hover:text-red-300 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete session
          </button>
        </div>
      )}
    </div>
  );
}
