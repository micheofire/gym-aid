"use server";

import { createClient } from "@/lib/supabase/server";
import { DEFAULT_PLAN } from "@/lib/constants";
import { revalidatePath } from "next/cache";
import type { WorkoutDay } from "@/types";

export async function getWorkoutPlan(): Promise<WorkoutDay[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: days } = await supabase
    .from("workout_days")
    .select("*, exercises:workout_exercises(*)")
    .eq("user_id", user.id)
    .order("sort_order");

  if (!days || days.length === 0) {
    await seedDefaultPlan(user.id);
    return getWorkoutPlan();
  }

  return days.map((d) => ({
    ...d,
    exercises: (d.exercises || []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) =>
        a.sort_order - b.sort_order
    ),
  }));
}

async function seedDefaultPlan(userId: string) {
  const supabase = await createClient();

  for (const plan of DEFAULT_PLAN) {
    const { data: day } = await supabase
      .from("workout_days")
      .insert({
        user_id: userId,
        day: plan.day,
        label: plan.label,
        focus: plan.focus,
        color: plan.color,
        sort_order: plan.sort_order,
      })
      .select()
      .single();

    if (day) {
      await supabase.from("workout_exercises").insert(
        plan.exercises.map((name, i) => ({
          user_id: userId,
          day_id: day.id,
          name,
          sort_order: i,
        }))
      );
    }
  }
}

export async function updateWorkoutDay(
  id: number,
  data: Partial<Pick<WorkoutDay, "day" | "label" | "focus" | "color" | "sort_order">>
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("workout_days")
    .update(data)
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/plan");
  revalidatePath("/");
}

export async function addWorkoutDay(data: {
  day: string;
  label: string;
  focus: string;
  color: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: existing } = await supabase
    .from("workout_days")
    .select("sort_order")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: false })
    .limit(1);

  const sort_order = existing?.[0] ? existing[0].sort_order + 1 : 0;

  const { data: day, error } = await supabase
    .from("workout_days")
    .insert({ ...data, user_id: user.id, sort_order })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/plan");
  return day;
}

export async function deleteWorkoutDay(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("workout_days").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/plan");
  revalidatePath("/");
}

export async function addExercise(dayId: number, name: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: existing } = await supabase
    .from("workout_exercises")
    .select("sort_order")
    .eq("day_id", dayId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const sort_order = existing?.[0] ? existing[0].sort_order + 1 : 0;

  const { error } = await supabase.from("workout_exercises").insert({
    user_id: user.id,
    day_id: dayId,
    name: name.trim(),
    sort_order,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/plan");
}

export async function removeExercise(id: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("workout_exercises")
    .delete()
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/plan");
}

export async function reorderExercises(
  exercises: { id: number; sort_order: number }[]
) {
  const supabase = await createClient();
  await Promise.all(
    exercises.map(({ id, sort_order }) =>
      supabase
        .from("workout_exercises")
        .update({ sort_order })
        .eq("id", id)
    )
  );
  revalidatePath("/plan");
}

export async function reorderDays(days: { id: number; sort_order: number }[]) {
  const supabase = await createClient();
  await Promise.all(
    days.map(({ id, sort_order }) =>
      supabase.from("workout_days").update({ sort_order }).eq("id", id)
    )
  );
  revalidatePath("/plan");
  revalidatePath("/");
}
