"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { BodyWeightEntry } from "@/types";

export async function getBodyWeightEntries(
  limit?: number
): Promise<BodyWeightEntry[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from("body_weight")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data } = await query;
  return (data || []) as BodyWeightEntry[];
}

export async function upsertBodyWeight(date: string, weight: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("body_weight").upsert(
    {
      user_id: user.id,
      date,
      weight,
    },
    { onConflict: "user_id,date" }
  );

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/stats");
}

export async function getLatestBodyWeight(): Promise<BodyWeightEntry | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("body_weight")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .limit(1)
    .single();

  return data as BodyWeightEntry | null;
}
