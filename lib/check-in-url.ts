import "server-only";

export function getCheckInUrl() {
  const vercelHost = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    : process.env.VERCEL_URL;
  const origin = process.env.APP_URL?.trim() || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

  try {
    const url = new URL("/check-in", origin);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
