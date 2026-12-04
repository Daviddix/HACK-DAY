"use server";

import { z } from "zod";
import { studentSchema } from "@/lib/student";
import { recordAttendance } from "@/lib/attendance";
import type { CheckInState } from "./state";

export async function checkIn(_previous: CheckInState, formData: FormData): Promise<CheckInState> {
  const fullName = formData.get("fullName");
  const matricNumber = formData.get("matricNumber");
  const result = studentSchema.safeParse({
    fullName: typeof fullName === "string" ? fullName : "",
    matricNumber: typeof matricNumber === "string" ? matricNumber : "",
  });

  if (!result.success) return { status: "invalid", errors: z.flattenError(result.error).fieldErrors };

  const status = await recordAttendance(result.data.fullName, result.data.matricNumber);
  return { status };
}
