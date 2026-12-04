import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { studentSchema } from "./student";

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("Configure SESSION_SECRET before creating cards.");
  return value;
}

function eventId() {
  return process.env.EVENT_ID?.trim() || "mlh-hack-day";
}

function signature(payload: string) {
  return createHmac("sha256", secret()).update(`tapin-student-v1.${payload}`).digest();
}

export function createStudentCard(student: { fullName: string; matricNumber: string }) {
  const parsed = studentSchema.parse(student);
  const payload = Buffer.from(JSON.stringify({ ...parsed, eventId: eventId() })).toString("base64url");
  return `${payload}.${signature(payload).toString("base64url")}`;
}

export function readStudentCard(token: string) {
  if (token.length > 2048 || !/^[\w-]+\.[\w-]{43}$/.test(token)) return null;
  try {
    const [payload, supplied] = token.split(".");
    const expected = signature(payload);
    const actual = Buffer.from(supplied, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (value.eventId !== eventId()) return null;
    const result = studentSchema.safeParse(value);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
