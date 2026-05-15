"use client";

import { useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult, DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import { GripVertical, ChevronDown, ChevronUp, Pencil, Trash2, Plus, X, Check } from "lucide-react";
import { DAYS_OF_WEEK } from "@/lib/constants";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { WorkoutDay, WorkoutExercise, Session } from "@/types";

interface DayCardProps {
  day: WorkoutDay;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  onUpdate: (data: Partial<Pick<WorkoutDay, "day" | "label" | "focus" | "color">>) => Promise<void>;
  onDelete: () => void;
  onAddExercise: (name: string) => Promise<void>;
  onRemoveExercise: (id: number) => Promise<void>;
  sessions: Session[];
}

export function DayCard({
  day,
  dragHandleProps,
  onUpdate,
  onDelete,
  onAddExercise,
  onRemoveExercise,
  sessions,
}: DayCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newExercise, setNewExercise] = useState("");
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    day: day.day,
    label: day.label,
    focus: day.focus,
    color: day.color,
  });

  const exerciseNamesWithHistory = new Set(
    sessions
      .filter((s) => s.day === day.day)
      .flatMap((s) => s.exercises.map((e) => e.name))
  );

  async function handleSaveEdit() {
    await onUpdate(editForm);
    setEditing(false);
  }

  async function handleAddExercise() {
    if (!newExercise.trim()) return;
    await onAddExercise(newExercise.trim());
    setNewExercise("");
  }

  const removingExercise = day.exercises?.find((e) => e.id === removingId);
  const removingHasHistory = removingExercise
    ? exerciseNamesWithHistory.has(removingExercise.name)
    : false;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
         style={{ borderLeftColor: day.color, borderLeftWidth: 3 }}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div
            {...dragHandleProps}
            className="mt-0.5 text-zinc-600 hover:text-zinc-400 cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </div>

          {editing ? (
            <div className="flex-1 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Day</label>
                  <select
                    value={editForm.day}
                    onChange={(e) => setEditForm({ ...editForm, day: e.target.value })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Label</label>
                  <input
                    value={editForm.label}
                    onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Focus</label>
                <input
                  value={editForm.focus}
                  onChange={(e) => setEditForm({ ...editForm, focus: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={editForm.color}
                    onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                    className="w-9 h-9 rounded-lg border border-zinc-700 bg-zinc-800 cursor-pointer p-0.5"
                  />
                  <span className="text-xs text-zinc-400">{editForm.color}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors"
                >
                  <Check className="w-3 h-3" /> Save
                </button>
                <button
                  onClick={() => { setEditing(false); setEditForm({ day: day.day, label: day.label, focus: day.focus, color: day.color }); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
                >
                  <X className="w-3 h-3" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-semibold px-1.5 py-0.5 rounded"
                  style={{ color: day.color, backgroundColor: `${day.color}20` }}
                >
                  {day.label}
                </span>
                <span className="font-medium text-white">{day.day}</span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5 truncate">{day.focus}</p>
            </div>
          )}

          {!editing && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onDelete}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                {expanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {expanded && !editing && (
        <div className="border-t border-zinc-800 p-4 space-y-3">
          <ExerciseList
            dayId={day.id}
            exercises={day.exercises || []}
            onRemove={(id) => setRemovingId(id)}
          />

          <div className="flex gap-2">
            <input
              value={newExercise}
              onChange={(e) => setNewExercise(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddExercise()}
              placeholder="New exercise name"
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
            <button
              onClick={handleAddExercise}
              disabled={!newExercise.trim()}
              className="bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>
      )}

      {removingId && removingExercise && (
        <ConfirmDialog
          title={`Remove "${removingExercise.name}"?`}
          message={
            removingHasHistory
              ? "This exercise has logged history. History will be preserved but the exercise will be removed from this day's plan."
              : "This exercise will be removed from the plan."
          }
          confirmLabel="Remove"
          dangerous
          onConfirm={async () => {
            await onRemoveExercise(removingId);
            setRemovingId(null);
          }}
          onCancel={() => setRemovingId(null)}
        />
      )}
    </div>
  );
}

function ExerciseList({
  dayId,
  exercises,
  onRemove,
}: {
  dayId: number;
  exercises: WorkoutExercise[];
  onRemove: (id: number) => void;
}) {
  if (exercises.length === 0) {
    return (
      <p className="text-xs text-zinc-600 text-center py-2">
        No exercises yet — add one below
      </p>
    );
  }

  return (
    <Droppable droppableId={`exercises-${dayId}`} type="EXERCISE">
      {(provided) => (
        <ul
          ref={provided.innerRef}
          {...provided.droppableProps}
          className="space-y-1"
        >
          {exercises.map((exercise, index) => (
            <Draggable
              key={exercise.id}
              draggableId={`exercise-${exercise.id}`}
              index={index}
            >
              {(provided, snapshot) => (
                <li
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm ${
                    snapshot.isDragging
                      ? "bg-zinc-700"
                      : "hover:bg-zinc-800"
                  }`}
                >
                  <span
                    {...provided.dragHandleProps}
                    className="text-zinc-600 hover:text-zinc-400 cursor-grab active:cursor-grabbing"
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs text-zinc-500 w-4 text-right shrink-0">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-zinc-200">{exercise.name}</span>
                  <button
                    onClick={() => onRemove(exercise.id)}
                    className="text-zinc-600 hover:text-red-400 transition-colors shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </ul>
      )}
    </Droppable>
  );
}
