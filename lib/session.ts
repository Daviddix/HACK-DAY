import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_DURATION = 8 * 60 * 60;
const COOKIE_NAME = "tapin_organiser";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

function getCredentials() {
  const password = process.env.ORGANISER_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  return password && secret && secret.length >= 32 ? { password, secret } : null;
}

function equal(first: string, second: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(first), digest(second));
}

function sign(expires: string, { password, secret }: NonNullable<ReturnType<typeof getCredentials>>) {
  return createHmac("sha256", secret)
    .update(JSON.stringify(["tapin-organiser-v1", expires, password]))
    .digest("base64url");
}

export async function startOrganiserSession(password: string) {
  const credentials = getCredentials();
  if (!credentials) return "unavailable";
  if (!equal(password, credentials.password)) return "invalid";

  const expires = String(Math.floor(Date.now() / 1000) + SESSION_DURATION);
  (await cookies()).set(COOKIE_NAME, `${expires}.${sign(expires, credentials)}`, {
    ...cookieOptions,
    maxAge: SESSION_DURATION,
  });
  return "ok";
}

export async function hasOrganiserSession() {
  const credentials = getCredentials();
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!credentials || !value || !/^\d{10,12}\.[\w-]{43}$/.test(value)) return false;

  const [expires, signature] = value.split(".");
  return Number(expires) > Math.floor(Date.now() / 1000) && equal(signature, sign(expires, credentials));
}

export async function requireOrganiser() {
  if (!(await hasOrganiserSession())) redirect("/admin/login");
}

export async function clearOrganiserSession() {
  (await cookies()).set(COOKIE_NAME, "", { ...cookieOptions, maxAge: 0 });
}
