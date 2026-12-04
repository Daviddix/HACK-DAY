"use server";

import { z } from "zod";
import { recordAttendance } from "@/lib/attendance";
import type { CheckInState } from "./state";

const checkInSchema = z.object({
  fullName: z.string().transform((value) => value.trim().replace(/\s+/g, " ")).pipe(
    z.string().min(2, "Enter your full name.").max(100, "Use at most 100 characters.")
      .regex(/\p{L}/u, "Enter a name that contains letters."),
  ),
  matricNumber: z.string().transform((value) => value.normalize("NFKC").replace(/\s+/g, "").toUpperCase()).pipe(
    z.string().min(1, "Enter your matriculation number.")
      .regex(/^(?=.*[0-9])[A-Z0-9][A-Z0-9/-]{2,39}$/, "Use 3 to 40 characters, including a number. Letters, slashes and hyphens are allowed."),
  ),
});

export async function checkIn(_previous: CheckInState, formData: FormData): Promise<CheckInState> {
  const fullName = formData.get("fullName");
  const matricNumber = formData.get("matricNumber");
  const result = checkInSchema.safeParse({
    fullName: typeof fullName === "string" ? fullName : "",
    matricNumber: typeof matricNumber === "string" ? matricNumber : "",
  });

  if (!result.success) return { status: "invalid", errors: z.flattenError(result.error).fieldErrors };

  const status = await recordAttendance(result.data.fullName, result.data.matricNumber);
  return { status };
}
