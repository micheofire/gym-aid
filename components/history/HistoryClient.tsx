"use client";

import { useState, useTransition } from "react";
import { deleteSession } from "@/lib/actions/sessions";
import { SessionCard } from "./SessionCard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Filter } from "lucide-react";
import type { Session, WorkoutDay } from "@/types";
import toast from "react-hot-toast";

interface HistoryClientProps {
  sessions: Session[];
  workoutDays: WorkoutDay[];
}

export function HistoryClient({ sessions: initial, workoutDays }: HistoryClientProps) {
  const [sessions, setSessions] = useState<Session[]>(initial);
  const [filter, setFilter] = useState<string>("all");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const filtered =
    filter === "all" ? sessions : sessions.filter((s) => s.day === filter);

  async function handleDelete(id: number) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setDeletingId(null);
    startTransition(async () => {
      try {
        await deleteSession(id);
        toast.success("Session deleted");
      } catch {
        setSessions(initial);
        toast.error("Failed to delete session");
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <Filter className="w-4 h-4 text-zinc-500 shrink-0" />
        <button
          onClick={() => setFilter("all")}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            filter === "all"
              ? "bg-zinc-700 text-white"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800"
          }`}
        >
          All
        </button>
        {workoutDays.map((day) => (
          <button
            key={day.day}
            onClick={() => setFilter(day.day)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === day.day
                ? "text-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800"
            }`}
            style={
              filter === day.day
                ? { backgroundColor: day.color }
                : undefined
            }
          >
            {day.day}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-zinc-600">
          <p className="text-base font-medium">No sessions yet</p>
          <p className="text-sm mt-1">Start logging workouts to see history here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((session) => {
            const dayInfo = workoutDays.find((d) => d.day === session.day);
            return (
              <SessionCard
                key={session.id}
                session={session}
                color={dayInfo?.color ?? "#71717a"}
                label={dayInfo?.label ?? session.day}
                onDelete={() => setDeletingId(session.id)}
              />
            );
          })}
        </div>
      )}

      {deletingId && (
        <ConfirmDialog
          title="Delete session?"
          message="This session will be permanently deleted and removed from your stats."
          confirmLabel="Delete"
          dangerous
          onConfirm={() => handleDelete(deletingId)}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  );
}
