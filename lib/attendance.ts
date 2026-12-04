import "server-only";

import { DatabaseError, Pool } from "pg";
import { requireOrganiser } from "@/lib/session";

type AttendanceRow = {
  id: string;
  event_id: string;
  full_name: string;
  matric_number: string;
  checked_in_at: string;
};
const globalDatabase = globalThis as typeof globalThis & { attendancePool?: Pool };

function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing.");

  if (!globalDatabase.attendancePool) {
    const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5000 });
    pool.on("error", () => console.error("TapIn database connection failed"));
    globalDatabase.attendancePool = pool;
  }
  return globalDatabase.attendancePool;
}

function eventId() {
  return process.env.EVENT_ID?.trim() || "mlh-hack-day";
}

export async function recordAttendance(fullName: string, matricNumber: string) {
  try {
    await database().query(
      "INSERT INTO attendance (event_id, full_name, matric_number) VALUES ($1, $2, $3)",
      [eventId(), fullName, matricNumber],
    );
    return "recorded";
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505") return "duplicate";
    console.error("TapIn attendance insert failed", error instanceof DatabaseError ? error.code : "connection error");
  }

  return "unavailable";
}

export const attendancePageSize = 25;

export async function getAttendance(page: number) {
  await requireOrganiser();

  try {
    const start = (page - 1) * attendancePageSize;
    const pool = database();
    const event = eventId();
    const [result, total] = await Promise.all([
      pool.query<Omit<AttendanceRow, "event_id" | "checked_in_at"> & { checked_in_at: Date }>(
        `SELECT id, full_name, matric_number, checked_in_at FROM attendance
         WHERE event_id = $1 ORDER BY checked_in_at DESC, id DESC LIMIT $2 OFFSET $3`,
        [event, attendancePageSize, start],
      ),
      pool.query<{ count: string }>("SELECT count(*) FROM attendance WHERE event_id = $1", [event]),
    ]);
    return {
      rows: result.rows.map((row) => ({ ...row, checked_in_at: row.checked_in_at.toISOString() })),
      count: Number(total.rows[0].count),
    };
  } catch {
    console.error("TapIn could not connect to the attendance database");
  }

  return null;
}
