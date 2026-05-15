"use client";

import { useState } from "react";
import { DAYS_OF_WEEK } from "@/lib/constants";
import { X } from "lucide-react";

interface AddDayFormProps {
  onSave: (data: {
    day: string;
    label: string;
    focus: string;
    color: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export function AddDayForm({ onSave, onCancel }: AddDayFormProps) {
  const [form, setForm] = useState({
    day: "Monday",
    label: "",
    focus: "",
    color: "#e85d04",
  });
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!form.label.trim() || !form.focus.trim()) return;
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">New Training Day</h3>
        <button onClick={onCancel} className="text-zinc-500 hover:text-zinc-300">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-zinc-500 mb-1 block">Day</label>
          <select
            value={form.day}
            onChange={(e) => setForm({ ...form, day: e.target.value })}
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
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            placeholder="e.g. Push"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-orange-500"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Focus / muscle groups</label>
        <input
          value={form.focus}
          onChange={(e) => setForm({ ...form, focus: e.target.value })}
          placeholder="e.g. Chest · Shoulders · Triceps"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-orange-500"
        />
      </div>

      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Accent color</label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-9 h-9 rounded-lg border border-zinc-700 bg-zinc-800 cursor-pointer p-0.5"
          />
          <span className="text-xs text-zinc-400">{form.color}</span>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={handleSave}
          disabled={saving || !form.label.trim() || !form.focus.trim()}
          className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-sm font-medium py-2 rounded-lg transition-colors"
        >
          {saving ? "Saving…" : "Add day"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
