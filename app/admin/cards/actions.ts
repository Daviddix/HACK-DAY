"use server";

import { requireOrganiser } from "@/lib/session";
import { studentSchema } from "@/lib/student";
import { createStudentCard } from "@/lib/student-card";
import { getCheckInUrl } from "@/lib/check-in-url";

export type CardState = { url?: string; name?: string; error?: string };

export async function generateCard(_previous: CardState, form: FormData): Promise<CardState> {
  await requireOrganiser();
  const result = studentSchema.safeParse({ fullName: form.get("fullName"), matricNumber: form.get("matricNumber") });
  if (!result.success) return { error: result.error.issues[0].message };
  const origin = getCheckInUrl();
  if (!origin) return { error: "Set APP_URL to your website address first." };
  try {
    const url = new URL("/admin/tap", origin);
    url.searchParams.set("card", createStudentCard(result.data));
    return { url: url.href, name: result.data.fullName };
  } catch {
    return { error: "Could not create the card. Check SESSION_SECRET in the server configuration." };
  }
}
