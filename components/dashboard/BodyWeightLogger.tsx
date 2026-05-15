"use client";

import { useState } from "react";
import { upsertBodyWeight } from "@/lib/actions/bodyWeight";
import { getTodayDate } from "@/lib/utils";
import { Scale, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface BodyWeightLoggerProps {
  currentWeight: number | null;
}

export function BodyWeightLogger({ currentWeight }: BodyWeightLoggerProps) {
  const [weight, setWeight] = useState(currentWeight?.toString() ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    const val = parseFloat(weight);
    if (!val || val <= 0) {
      toast.error("Enter a valid weight");
      return;
    }
    setLoading(true);
    try {
      await upsertBodyWeight(getTodayDate(), val);
      toast.success("Weight logged!");
    } catch {
      toast.error("Failed to save weight");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Scale className="w-4 h-4 text-purple-400" />
        <h3 className="text-sm font-medium text-white">Log Body Weight</h3>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="number"
            step="0.1"
            min="0"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 80.5"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm pr-10"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
            kg
          </span>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
        >
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          Save
        </button>
      </div>
    </div>
  );
}
