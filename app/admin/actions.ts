"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clearOrganiserSession, requireOrganiser, startOrganiserSession } from "@/lib/session";

const passwordSchema = z.string().min(1).max(1024);

export async function login(_previous: string, formData: FormData): Promise<string> {
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return "Enter the organiser password.";

  const status = await startOrganiserSession(password.data);
  if (status === "invalid") return "That password doesn’t match. Try again.";
  if (status === "unavailable") return "Organiser sign-in is unavailable. Check the setup and try again.";

  redirect("/admin");
}

export async function logout() {
  await requireOrganiser();
  await clearOrganiserSession();
  redirect("/admin/login");
}
