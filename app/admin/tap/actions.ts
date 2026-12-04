"use server";

import { revalidatePath } from "next/cache";
import { hasOrganiserSession } from "@/lib/session";
import { readStudentCard } from "@/lib/student-card";
import { recordAttendance } from "@/lib/attendance";

export async function recordCard(token: string) {
  if (!(await hasOrganiserSession())) return "unauthorised" as const;
  if (typeof token !== "string") return "invalid" as const;
  const student = readStudentCard(token);
  if (!student) return "invalid" as const;
  const status = await recordAttendance(student.fullName, student.matricNumber);
  if (status === "recorded") revalidatePath("/admin");
  return status;
}
