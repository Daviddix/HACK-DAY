import "server-only";

import { createClient } from "@supabase/supabase-js";
import { requireOrganiser } from "@/lib/session";

type AttendanceRow = {
  id: string;
  event_id: string;
  full_name: string;
  matric_number: string;
  checked_in_at: string;
};
type AttendanceInput = Pick<AttendanceRow, "event_id" | "full_name" | "matric_number">;
type Database = {
  public: {
    Tables: {
      attendance: {
        Row: AttendanceRow;
        Insert: AttendanceInput;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};

function database() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase configuration is missing.");

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

function eventId() {
  return process.env.EVENT_ID?.trim() || "mlh-hack-day";
}

export async function recordAttendance(fullName: string, matricNumber: string) {
  try {
    const { error } = await database().from("attendance").insert({
      event_id: eventId(),
      full_name: fullName,
      matric_number: matricNumber,
    });

    if (!error) return "recorded";
    if (error.code === "23505") return "duplicate";
    console.error("TapIn attendance insert failed", error.code);
  } catch {
    console.error("TapIn could not connect to the attendance database");
  }

  return "unavailable";
}

export const attendancePageSize = 25;

export async function getAttendance(page: number) {
  await requireOrganiser();

  try {
    const start = (page - 1) * attendancePageSize;
    const { data, count, error } = await database()
      .from("attendance")
      .select("id, full_name, matric_number, checked_in_at", { count: "exact" })
      .eq("event_id", eventId())
      .order("checked_in_at", { ascending: false })
      .order("id", { ascending: false })
      .range(start, start + attendancePageSize - 1);

    if (!error && count !== null) return { rows: data, count };
    if (error?.code === "PGRST103") return { rows: [], count: null };
    console.error("TapIn attendance query failed", error?.code);
  } catch {
    console.error("TapIn could not connect to the attendance database");
  }

  return null;
}
