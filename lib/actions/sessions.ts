"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Session, Exercise } from "@/types";

export async function getSessions(day?: string): Promise<Session[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  let query = supabase
    .from("sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (day) {
    query = query.eq("day", day);
  }

  const { data } = await query;
  return (data || []) as Session[];
}

export async function getSessionById(id: number): Promise<Session | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .single();
  return data as Session | null;
}

export async function saveSession(
  date: string,
  day: string,
  exercises: Exercise[],
  note: string
): Promise<{ id: number }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      user_id: user.id,
      date,
      day,
      exercises,
      note: note || null,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/history");
  revalidatePath("/");
  revalidatePath("/stats");
  revalidatePath("/pbs");
  return data;
}

export async function deleteSession(id: number) {
  const supabase = await createClient();
  const { error } = await supabase.from("sessions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/history");
  revalidatePath("/");
  revalidatePath("/stats");
  revalidatePath("/pbs");
}

export async function getThisWeekSessions(): Promise<Session[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(today);
  monday.setDate(diff);
  const weekStart = monday.toISOString().split("T")[0];

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const weekEnd = sunday.toISOString().split("T")[0];

  const { data } = await supabase
    .from("sessions")
    .select("*")
    .eq("user_id", user.id)
    .gte("date", weekStart)
    .lte("date", weekEnd);

  return (data || []) as Session[];
}

export async function getAllSessions(): Promise<Session[]> {
  return getSessions();
}
