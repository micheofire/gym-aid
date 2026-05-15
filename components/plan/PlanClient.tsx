"use client";

import { useState, useTransition } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import {
  addWorkoutDay,
  reorderDays,
  updateWorkoutDay,
  deleteWorkoutDay,
  addExercise,
  removeExercise,
  reorderExercises,
} from "@/lib/actions/plan";
import { DayCard } from "./DayCard";
import { AddDayForm } from "./AddDayForm";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { WorkoutDay, Session } from "@/types";
import toast from "react-hot-toast";

interface PlanClientProps {
  initialDays: WorkoutDay[];
  sessions: Session[];
}

export function PlanClient({ initialDays, sessions }: PlanClientProps) {
  const [days, setDays] = useState<WorkoutDay[]>(initialDays);
  const [showAddDay, setShowAddDay] = useState(false);
  const [deletingDayId, setDeletingDayId] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const sessionDays = new Set(sessions.map((s) => s.day));

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    const { source, destination, type } = result;

    if (type === "DAY") {
      const reordered = Array.from(days);
      const [moved] = reordered.splice(source.index, 1);
      reordered.splice(destination.index, 0, moved);
      const updated = reordered.map((d, i) => ({ ...d, sort_order: i }));
      setDays(updated);
      startTransition(async () => {
        try {
          await reorderDays(updated.map((d) => ({ id: d.id, sort_order: d.sort_order })));
        } catch {
          setDays(days);
          toast.error("Failed to reorder days");
        }
      });
      return;
    }

    // Exercise reorder within a day
    const dayId = parseInt(result.source.droppableId.replace("exercises-", ""), 10);
    const day = days.find((d) => d.id === dayId);
    if (!day?.exercises) return;

    const reordered = Array.from(day.exercises);
    const [moved] = reordered.splice(source.index, 1);
    reordered.splice(destination.index, 0, moved);
    const updated = reordered.map((e, i) => ({ ...e, sort_order: i }));

    setDays(days.map((d) => d.id === dayId ? { ...d, exercises: updated } : d));
    startTransition(async () => {
      try {
        await reorderExercises(updated.map((e) => ({ id: e.id, sort_order: e.sort_order })));
      } catch {
        setDays(days);
        toast.error("Failed to reorder exercises");
      }
    });
  }

  async function handleUpdateDay(
    id: number,
    data: Partial<Pick<WorkoutDay, "day" | "label" | "focus" | "color">>
  ) {
    const prev = days.find((d) => d.id === id);
    setDays(days.map((d) => d.id === id ? { ...d, ...data } : d));
    try {
      await updateWorkoutDay(id, data);
      toast.success("Day updated");
    } catch {
      if (prev) setDays(days.map((d) => d.id === id ? prev : d));
      toast.error("Failed to update day");
    }
  }

  async function handleDeleteDay(id: number) {
    setDays(days.filter((d) => d.id !== id));
    setDeletingDayId(null);
    try {
      await deleteWorkoutDay(id);
      toast.success("Training day removed");
    } catch {
      setDays(initialDays);
      toast.error("Failed to delete day");
    }
  }

  async function handleAddExercise(dayId: number, name: string) {
    try {
      await addExercise(dayId, name);
      // Optimistically add with a temp id — the server revalidates
      const day = days.find((d) => d.id === dayId);
      const sortOrder = (day?.exercises?.length ?? 0);
      const tempExercise = { id: Date.now(), user_id: "", day_id: dayId, name, sort_order: sortOrder };
      setDays(days.map((d) =>
        d.id === dayId
          ? { ...d, exercises: [...(d.exercises || []), tempExercise] }
          : d
      ));
      toast.success("Exercise added");
    } catch {
      toast.error("Failed to add exercise");
    }
  }

  async function handleRemoveExercise(dayId: number, exerciseId: number) {
    setDays(days.map((d) =>
      d.id === dayId
        ? { ...d, exercises: (d.exercises || []).filter((e) => e.id !== exerciseId) }
        : d
    ));
    try {
      await removeExercise(exerciseId);
      toast.success("Exercise removed");
    } catch {
      setDays(initialDays);
      toast.error("Failed to remove exercise");
    }
  }

  async function handleAddDay(data: {
    day: string;
    label: string;
    focus: string;
    color: string;
  }) {
    try {
      const newDay = await addWorkoutDay(data);
      setDays([...days, { ...newDay, exercises: [] }]);
      setShowAddDay(false);
      toast.success("Training day added");
    } catch {
      toast.error("Failed to add day");
    }
  }

  const deletingDay = days.find((d) => d.id === deletingDayId);
  const deletingDayHasHistory = deletingDay
    ? sessionDays.has(deletingDay.day)
    : false;

  return (
    <div className="space-y-4">
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="days" type="DAY">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="space-y-3"
            >
              {days.map((day, index) => (
                <Draggable
                  key={day.id}
                  draggableId={`day-${day.id}`}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={snapshot.isDragging ? "opacity-80" : ""}
                    >
                      <DayCard
                        day={day}
                        dragHandleProps={provided.dragHandleProps}
                        onUpdate={(data) => handleUpdateDay(day.id, data)}
                        onDelete={() => setDeletingDayId(day.id)}
                        onAddExercise={(name) => handleAddExercise(day.id, name)}
                        onRemoveExercise={(id) => handleRemoveExercise(day.id, id)}
                        sessions={sessions}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {showAddDay ? (
        <AddDayForm
          onSave={handleAddDay}
          onCancel={() => setShowAddDay(false)}
        />
      ) : (
        <button
          onClick={() => setShowAddDay(true)}
          className="w-full border-2 border-dashed border-zinc-700 hover:border-zinc-600 rounded-xl py-4 flex items-center justify-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add training day
        </button>
      )}

      {deletingDayId && deletingDay && (
        <ConfirmDialog
          title={`Delete ${deletingDay.label} day?`}
          message={
            deletingDayHasHistory
              ? `Sessions logged for ${deletingDay.day} will remain in history but won't match a plan day. This cannot be undone.`
              : "This training day and all its exercises will be removed."
          }
          confirmLabel="Delete"
          dangerous
          onConfirm={() => handleDeleteDay(deletingDayId)}
          onCancel={() => setDeletingDayId(null)}
        />
      )}
    </div>
  );
}
